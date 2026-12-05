import ProjectDetailsClient from "./project-details-client";

export const instant = false;

interface ProjectDetailsPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function ProjectDetailsPage({
  params,
}: ProjectDetailsPageProps) {
  const { projectId } = await params;

  return <ProjectDetailsClient projectId={projectId} />;
}