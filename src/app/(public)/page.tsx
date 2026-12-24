import { HeroSection } from "@/components/sections/HeroSection";
import { SocialLinksSection } from "@/components/sections/SocialLinksSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { getAllProjects, getFeaturedProjects } from "@/lib/projects-db";
import { getAllExperiences } from "@/lib/experiences-db";
import { getActiveCvMeta } from "@/lib/cv-db";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [allProjects, featuredProjects, experiences, activeCv] =
    await Promise.all([
      getAllProjects(),
      getFeaturedProjects(3),
      getAllExperiences(),
      getActiveCvMeta(),
    ]);

  return (
    <div className="w-full min-h-screen bg-zinc-100/90 dark:bg-zinc-950 p-2.5 md:pl-0">
      <div className="w-full flex flex-col gap-2.5 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <HeroSection projectCount={allProjects.length} activeCv={activeCv} />
        <SocialLinksSection />
        <ProjectsSection
          projects={featuredProjects}
          totalCount={allProjects.length}
        />
        <ExperienceSection experiences={experiences} />
      </div>
    </div>
  );
}
