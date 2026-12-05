"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getOrganizationProjects,
  getProjectDetails,
  createProject,
  updateProject,
  deleteProject,
  type CreateProjectRequest,
  type UpdateProjectRequest,
} from "@/services/projects/project.service";

// Query Keys
export const projectKeys = {
  all: ["projects"] as const,

  lists: () => [...projectKeys.all, "list"] as const,

  list: (organizationId: string) =>
    [...projectKeys.lists(), organizationId] as const,

  details: () => [...projectKeys.all, "detail"] as const,

  detail: (projectId: string, organizationId: string) =>
    [...projectKeys.details(), projectId, organizationId] as const,
};

// GET all projects
export function useProjects(organizationId: string | null) {
  return useQuery({
    queryKey: projectKeys.list(organizationId ?? ""),
    queryFn: () => getOrganizationProjects(organizationId!),
    enabled: Boolean(organizationId),
  });
}

// GET project details
export function useProjectDetails(
  projectId: string | null,
  organizationId: string | null
) {
  return useQuery({
    queryKey: projectKeys.detail(
      projectId ?? "",
      organizationId ?? ""
    ),
    queryFn: () =>
      getProjectDetails(projectId!, organizationId!),
    enabled: Boolean(projectId && organizationId),
  });
}

// CREATE project
export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateProjectRequest) =>
      createProject(payload),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: projectKeys.list(variables.organizationId),
      });
    },
  });
}

// UPDATE project
export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      projectId,
      payload,
    }: {
      projectId: string;
      payload: UpdateProjectRequest;
    }) => updateProject(projectId, payload),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: projectKeys.list(
          variables.payload.organizationId
        ),
      });

      queryClient.invalidateQueries({
        queryKey: projectKeys.detail(
          variables.projectId,
          variables.payload.organizationId
        ),
      });
    },
  });
}

// DELETE project
export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      projectId,
      organizationId,
    }: {
      projectId: string;
      organizationId: string;
    }) => deleteProject(projectId, organizationId),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: projectKeys.list(variables.organizationId),
      });

      queryClient.removeQueries({
        queryKey: projectKeys.detail(
          variables.projectId,
          variables.organizationId
        ),
      });
    },
  });
}