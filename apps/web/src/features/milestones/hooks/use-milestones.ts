import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createMilestone,
  deleteMilestone,
  getMilestoneDetails,
  getProjectMilestones,
  updateMilestone,
  type CreateMilestoneRequest,
  type UpdateMilestoneRequest,
} from "@/services/milestones/milestone.service";

// Query keys
export const milestoneKeys = {
  all: ["milestones"] as const,

  lists: () => [...milestoneKeys.all, "list"] as const,

  list: (projectId: string, organizationId: string) =>
    [...milestoneKeys.lists(), projectId, organizationId] as const,

  details: () => [...milestoneKeys.all, "detail"] as const,

  detail: (
    milestoneId: string,
    projectId: string,
    organizationId: string
  ) =>
    [
      ...milestoneKeys.details(),
      milestoneId,
      projectId,
      organizationId,
    ] as const,
};

// Get all milestones of a project
export function useMilestones(
  projectId: string | null,
  organizationId: string | null
) {
  return useQuery({
    queryKey:
      projectId && organizationId
        ? milestoneKeys.list(projectId, organizationId)
        : milestoneKeys.lists(),

    queryFn: () => getProjectMilestones(projectId!, organizationId!),

    enabled: Boolean(projectId && organizationId),
  });
}

// Get single milestone details
export function useMilestoneDetails(
  milestoneId: string | null,
  projectId: string | null,
  organizationId: string | null
) {
  return useQuery({
    queryKey:
      milestoneId && projectId && organizationId
        ? milestoneKeys.detail(milestoneId, projectId, organizationId)
        : milestoneKeys.details(),

    queryFn: () =>
      getMilestoneDetails(milestoneId!, projectId!, organizationId!),

    enabled: Boolean(milestoneId && projectId && organizationId),
  });
}

// Create milestone
export function useCreateMilestone() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateMilestoneRequest) =>
      createMilestone(payload),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: milestoneKeys.list(
          variables.projectId,
          variables.organizationId
        ),
      });
    },
  });
}

// Update milestone
export function useUpdateMilestone() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      milestoneId,
      payload,
    }: {
      milestoneId: string;
      payload: UpdateMilestoneRequest;
    }) => updateMilestone(milestoneId, payload),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: milestoneKeys.list(
          variables.payload.projectId,
          variables.payload.organizationId
        ),
      });

      queryClient.invalidateQueries({
        queryKey: milestoneKeys.detail(
          variables.milestoneId,
          variables.payload.projectId,
          variables.payload.organizationId
        ),
      });
    },
  });
}

// Delete milestone
export function useDeleteMilestone() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      milestoneId,
      projectId,
      organizationId,
    }: {
      milestoneId: string;
      projectId: string;
      organizationId: string;
    }) => deleteMilestone(milestoneId, projectId, organizationId),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: milestoneKeys.list(
          variables.projectId,
          variables.organizationId
        ),
      });

      queryClient.removeQueries({
        queryKey: milestoneKeys.detail(
          variables.milestoneId,
          variables.projectId,
          variables.organizationId
        ),
      });
    },
  });
}