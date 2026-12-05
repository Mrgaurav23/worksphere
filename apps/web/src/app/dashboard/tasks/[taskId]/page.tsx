import TaskDetailsClient from "./task-details-client";

interface TaskDetailsPageProps {
  params: Promise<{
    taskId: string;
  }>;
}

export const instant = false;

export default async function TaskDetailsPage({
  params,
}: TaskDetailsPageProps) {
  const { taskId } = await params;

  return <TaskDetailsClient taskId={taskId} />;
}
