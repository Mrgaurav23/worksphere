import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createSubtask,
  deleteSubtask,
  getTaskSubtasks,
  toggleSubtaskCompletion,
  updateSubtask,
  type CreateSubtaskRequest,
  type UpdateSubtaskRequest,
} from "@/services/subtasks/subtask.service";

// Query keys
export const subtaskKeys = {
  all: ["subtasks"] as const,

  lists: () => [...subtaskKeys.all, "list"] as const,

  list: (
    taskId: string,
    projectId: string,
    organizationId: string
  ) =>
    [
      ...subtaskKeys.lists(),
      taskId,
      projectId,
      organizationId,
    ] as const,
};

// Get all subtasks of a task
export function useSubtasks(
  taskId: string | null,
  projectId: string | null,
  organizationId: string | null
) {
  return useQuery({
    queryKey:
      taskId && projectId && organizationId
        ? subtaskKeys.list(taskId, projectId, organizationId)
        : subtaskKeys.lists(),

    queryFn: () =>
      getTaskSubtasks(taskId!, projectId!, organizationId!),

    enabled: Boolean(taskId && projectId && organizationId),
  });
}

// Create subtask
export function useCreateSubtask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSubtaskRequest) =>
      createSubtask(payload),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: subtaskKeys.list(
          variables.taskId,
          variables.projectId,
          variables.organizationId
        ),
      });
    },
  });
}

// Update subtask
export function useUpdateSubtask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      subtaskId,
      taskId,
      payload,
    }: {
      subtaskId: string;
      taskId: string;
      payload: UpdateSubtaskRequest;
    }) => updateSubtask(subtaskId, taskId, payload),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: subtaskKeys.list(
          variables.taskId,
          variables.payload.projectId,
          variables.payload.organizationId
        ),
      });
    },
  });
}

// Toggle subtask completion
export function useToggleSubtaskCompletion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      subtaskId,
      taskId,
      projectId,
      organizationId,
    }: {
      subtaskId: string;
      taskId: string;
      projectId: string;
      organizationId: string;
    }) =>
      toggleSubtaskCompletion(
        subtaskId,
        taskId,
        projectId,
        organizationId
      ),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: subtaskKeys.list(
          variables.taskId,
          variables.projectId,
          variables.organizationId
        ),
      });
    },
  });
}

// Delete subtask
export function useDeleteSubtask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      subtaskId,
      taskId,
      projectId,
      organizationId,
    }: {
      subtaskId: string;
      taskId: string;
      projectId: string;
      organizationId: string;
    }) =>
      deleteSubtask(
        subtaskId,
        taskId,
        projectId,
        organizationId
      ),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: subtaskKeys.list(
          variables.taskId,
          variables.projectId,
          variables.organizationId
        ),
      });
    },
  });
}
