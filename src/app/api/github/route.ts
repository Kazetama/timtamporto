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

interface DenoContributionDay {
  contributionCount: number;
  contributionLevel: string;
  date: string;
}

interface DenoGithubContributions {
  totalContributions: number;
  contributions: DenoContributionDay[][];
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "bg-[#3178c6]",
  JavaScript: "bg-[#f1e05a]",
  Python: "bg-[#3572A5]",
  PHP: "bg-[#4F5D95]",
  Blade: "bg-[#f7523f]",
  HTML: "bg-[#e34c26]",
  CSS: "bg-[#563d7c]",
  Go: "bg-[#00ADD8]",
  Rust: "bg-[#dea584]",
  Shell: "bg-[#89e051]",
  Dockerfile: "bg-[#384d54]",
};

export async function GET() {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "timtamporto-dashboard",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const [userRes, reposRes, contribRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
        headers,
        next: { revalidate: 300 },
      }),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`,
        {
          headers,
          next: { revalidate: 300 },
        }
      ),
      fetch(`https://github-contributions-api.deno.dev/${GITHUB_USERNAME}.json`, {
        next: { revalidate: 300 },
      }),
    ]);

    const user = userRes.ok ? await userRes.json() : null;
    const rawRepos: RawGithubRepo[] = reposRes.ok ? await reposRes.json() : [];

    const ownRepos = Array.isArray(rawRepos)
      ? rawRepos.filter((r) => !r.fork)
      : [];

    const topRepos = [...ownRepos]
      .sort((a, b) => {
        if (b.stargazers_count !== a.stargazers_count) {
          return b.stargazers_count - a.stargazers_count;
        }
        return (
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        );
      })
      .slice(0, 6)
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
      .slice(0, 5)
      .map(([name, count]) => ({
        name,
        count,
        percentage:
          totalWithLang > 0 ? Math.round((count / totalWithLang) * 100) : 0,
        color: LANGUAGE_COLORS[name] || "bg-zinc-500",
      }));

    let contributions: { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }[] = [];
    let totalContributions = 0;

    if (contribRes.ok) {
      const contribJson = (await contribRes.json()) as DenoGithubContributions;
      if (contribJson?.contributions) {
        const months = [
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

        contributions = contribJson.contributions.flat().map((day) => {
          let level: 0 | 1 | 2 | 3 | 4 = 0;
          if (day.contributionLevel === "FIRST_QUARTILE") level = 1;
          else if (day.contributionLevel === "SECOND_QUARTILE") level = 2;
          else if (day.contributionLevel === "THIRD_QUARTILE") level = 3;
          else if (day.contributionLevel === "FOURTH_QUARTILE") level = 4;

          const dateObj = new Date(day.date);
          const dateStr = `${months[dateObj.getMonth()]} ${dateObj.getDate()}, ${dateObj.getFullYear()}`;

          return {
            date: dateStr,
            count: day.contributionCount,
            level,
          };
        });
        totalContributions = contribJson.totalContributions || 0;
      }
    }

    const isLive = Boolean(user || topRepos.length > 0 || contributions.length > 0);

    return NextResponse.json({
      source: isLive ? "live" : "fallback",
      fetchedAt: new Date().toISOString(),
      user,
      repos: topRepos,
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
