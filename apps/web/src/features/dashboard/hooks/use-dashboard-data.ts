"use client";

import { useQueries } from "@tanstack/react-query";

import { useProjects } from "@/features/projects/hooks/use-projects";
import { taskKeys } from "@/features/tasks/hooks/use-tasks";
import { milestoneKeys } from "@/features/milestones/hooks/use-milestones";

import { getProjectTasks } from "@/services/tasks/task.service";
import { getProjectMilestones } from "@/services/milestones/milestone.service";

export function useDashboardData(organizationId: string | null) {
  // Fetch organization projects
  const projectsQuery = useProjects(organizationId);

  const projects = projectsQuery.data?.data ?? [];

  // Fetch tasks of all projects
  const taskQueries = useQueries({
    queries: projects.map((project) => ({
      queryKey: taskKeys.list(project.id, organizationId!),
      queryFn: () =>
        getProjectTasks(project.id, organizationId!),
      enabled: Boolean(organizationId),
    })),
  });

  // Fetch milestones of all projects
  const milestoneQueries = useQueries({
    queries: projects.map((project) => ({
      queryKey: milestoneKeys.list(project.id, organizationId!),
      queryFn: () =>
        getProjectMilestones(project.id, organizationId!),
      enabled: Boolean(organizationId),
    })),
  });

  // Combine tasks from all projects
  const tasks = taskQueries.flatMap(
    (query) => query.data?.data ?? []
  );

  // Combine milestones from all projects
  const milestones = milestoneQueries.flatMap(
    (query) => query.data?.data ?? []
  );

  const isLoading =
    projectsQuery.isLoading ||
    taskQueries.some((query) => query.isLoading) ||
    milestoneQueries.some((query) => query.isLoading);

  const isError =
    projectsQuery.isError ||
    taskQueries.some((query) => query.isError) ||
    milestoneQueries.some((query) => query.isError);

  return {
    projects,
    tasks,
    milestones,
    isLoading,
    isError,
    error: projectsQuery.error,
  };
}