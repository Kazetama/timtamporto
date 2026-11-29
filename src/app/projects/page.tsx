import { ProjectsCatalog } from "@/components/ProjectsCatalog";
import { getAllProjects } from "@/lib/projects-db";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await getAllProjects();
  return <ProjectsCatalog projects={projects} />;
}
