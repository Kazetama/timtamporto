import { NextResponse } from "next/server";

const GITHUB_USERNAME = "Kazetama";

interface RawGithubRepo {
  fork: boolean;
  stargazers_count: number;
  name: string;
  language: string | null;
  html_url: string;
  description: string | null;
  updated_at: string;
}

interface JogruberContributionDay {
  date: string;
  count: number;
  level: number;
}

interface JogruberContributionsResponse {
  total?: Record<string, number>;
  contributions?: JogruberContributionDay[];
}

interface DenoContributionDay {
  contributionCount: number;
  contributionLevel: string;
  date: string;
}

interface DenoGithubContributions {
  totalContributions: number;
  contributions: DenoContributionDay[][];
}

interface ContributionEntry {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "bg-[#3178c6]",
  JavaScript: "bg-[#f1e05a]",
  Python: "bg-[#3572A5]",
  PHP: "bg-[#4F5D95]",
  Blade: "bg-[#f7523f]",
  HTML: "bg-[#e34c26]",
  CSS: "bg-[#563d7c]",
  SCSS: "bg-[#c6538c]",
  Go: "bg-[#00ADD8]",
  Rust: "bg-[#dea584]",
  Shell: "bg-[#89e051]",
  Dockerfile: "bg-[#384d54]",
  Java: "bg-[#b07219]",
  Kotlin: "bg-[#A97BFF]",
  Dart: "bg-[#00B4AB]",
  Vue: "bg-[#41b883]",
  "C++": "bg-[#f34b7d]",
  C: "bg-[#555555]",
  "Jupyter Notebook": "bg-[#DA5B0B]",
};

function formatIsoDateLabel(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (
    !Number.isFinite(year) ||
    !Number.isFinite(day) ||
    monthIdx < 0 ||
    monthIdx > 11
  ) {
    return isoDate;
  }
  return `${MONTHS[monthIdx]} ${day}, ${year}`;
}

function clampLevel(raw: number): 0 | 1 | 2 | 3 | 4 {
  if (raw <= 0) return 0;
  if (raw === 1) return 1;
  if (raw === 2) return 2;
  if (raw === 3) return 3;
  return 4;
}

async function fetchContributions(): Promise<{
  contributions: ContributionEntry[];
  totalContributions: number;
}> {
  // Primary: jogruber GitHub Contributions API (v4)
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`,
      {
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(8000),
      }
    );

    if (res.ok) {
      const json = (await res.json()) as JogruberContributionsResponse;
      if (Array.isArray(json.contributions) && json.contributions.length > 0) {
        const contributions: ContributionEntry[] = json.contributions.map(
          (day) => ({
            date: formatIsoDateLabel(day.date),
            count: Number(day.count) || 0,
            level: clampLevel(Number(day.level) || 0),
          })
        );

        const totalContributions =
          typeof json.total?.lastYear === "number"
            ? json.total.lastYear
            : contributions.reduce((sum, d) => sum + d.count, 0);

        return { contributions, totalContributions };
      }
    }
  } catch (err) {
    console.warn("Primary contributions API (jogruber) failed:", err);
  }

  // Secondary fallback: deno.dev GitHub Contributions API
  try {
    const res = await fetch(
      `https://github-contributions-api.deno.dev/${GITHUB_USERNAME}.json`,
      {
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(5000),
      }
    );

    if (res.ok) {
      const contribJson = (await res.json()) as DenoGithubContributions;
      if (contribJson?.contributions) {
        const contributions: ContributionEntry[] = contribJson.contributions
          .flat()
          .map((day) => {
            let level: 0 | 1 | 2 | 3 | 4 = 0;
            if (day.contributionLevel === "FIRST_QUARTILE") level = 1;
            else if (day.contributionLevel === "SECOND_QUARTILE") level = 2;
            else if (day.contributionLevel === "THIRD_QUARTILE") level = 3;
            else if (day.contributionLevel === "FOURTH_QUARTILE") level = 4;

            return {
              date: formatIsoDateLabel(day.date),
              count: day.contributionCount,
              level,
            };
          });

        return {
          contributions,
          totalContributions:
            contribJson.totalContributions ||
            contributions.reduce((sum, d) => sum + d.count, 0),
        };
      }
    }
  } catch (err) {
    console.warn("Fallback contributions API (deno.dev) failed:", err);
  }

  return { contributions: [], totalContributions: 0 };
}

export async function GET() {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "timtamporto-dashboard",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const [userResult, reposResult, contribResult] = await Promise.allSettled([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
        headers,
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(8000),
      }),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`,
        {
          headers,
          next: { revalidate: 300 },
          signal: AbortSignal.timeout(8000),
        }
      ),
      fetchContributions(),
    ]);

    const user =
      userResult.status === "fulfilled" && userResult.value.ok
        ? await userResult.value.json()
        : null;

    const rawRepos: RawGithubRepo[] =
      reposResult.status === "fulfilled" && reposResult.value.ok
        ? await reposResult.value.json()
        : [];

    const ownRepos = Array.isArray(rawRepos)
      ? rawRepos.filter((r) => !r.fork)
      : [];

    const sortedRepos = [...ownRepos]
      .sort((a, b) => {
        if (b.stargazers_count !== a.stargazers_count) {
          return b.stargazers_count - a.stargazers_count;
        }
        return (
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        );
      })
      .map((r) => ({
        name: r.name,
        language: r.language,
        stargazers_count: r.stargazers_count,
        html_url: r.html_url,
        description: r.description,
        updated_at: r.updated_at,
      }));

    // Calculate real language distribution from Kazetama's repositories
    const langCounts = new Map<string, number>();
    for (const repo of ownRepos) {
      if (repo.language) {
        langCounts.set(repo.language, (langCounts.get(repo.language) || 0) + 1);
      }
    }

    const totalWithLang = Array.from(langCounts.values()).reduce(
      (sum, count) => sum + count,
      0
    );

    const languages = Array.from(langCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({
        name,
        count,
        percentage:
          totalWithLang > 0 ? Math.round((count / totalWithLang) * 100) : 0,
        color: LANGUAGE_COLORS[name] || "bg-zinc-500",
      }));

    const { contributions, totalContributions } =
      contribResult.status === "fulfilled"
        ? contribResult.value
        : { contributions: [], totalContributions: 0 };

    const isLive = Boolean(
      user || sortedRepos.length > 0 || contributions.length > 0
    );

    return NextResponse.json({
      source: isLive ? "live" : "fallback",
      fetchedAt: new Date().toISOString(),
      user,
      repos: sortedRepos,
      languages,
      contributions,
      totalContributions,
    });
  } catch (error) {
    console.error("GitHub API route error:", error);
    return NextResponse.json(
      {
        source: "fallback",
        fetchedAt: new Date().toISOString(),
        user: null,
        repos: [],
        languages: [],
        contributions: [],
        totalContributions: 0,
      },
      { status: 200 }
    );
  }
}
