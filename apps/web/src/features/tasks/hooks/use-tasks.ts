import {
  useMutation,
  useQuery,
  useQueryClient,
  useQueries,
} from "@tanstack/react-query";

import {
  createTask,
  deleteTask,
  getProjectTasks,
  getTaskDetails,
  updateTask,
  type CreateTaskRequest,
  type UpdateTaskRequest,
} from "@/services/tasks/task.service";

// Query keys
export const taskKeys = {
  all: ["tasks"] as const,

  lists: () => [...taskKeys.all, "list"] as const,

  list: (projectId: string, organizationId: string) =>
    [...taskKeys.lists(), projectId, organizationId] as const,

  details: () => [...taskKeys.all, "detail"] as const,

  detail: (taskId: string, projectId: string, organizationId: string) =>
    [...taskKeys.details(), taskId, projectId, organizationId] as const,
};

// Get all tasks of a project
export function useTasks(
  projectId: string | null,
  organizationId: string | null
) {
  return useQuery({
    queryKey:
      projectId && organizationId
        ? taskKeys.list(projectId, organizationId)
        : taskKeys.lists(),

    queryFn: () => getProjectTasks(projectId!, organizationId!),

    enabled: Boolean(projectId && organizationId),
  });
}

// Get single task details
export function useTaskDetails(
  taskId: string | null,
  projectId: string | null,
  organizationId: string | null
) {
  return useQuery({
    queryKey:
      taskId && projectId && organizationId
        ? taskKeys.detail(taskId, projectId, organizationId)
        : taskKeys.details(),

    queryFn: () =>
      getTaskDetails(taskId!, projectId!, organizationId!),

    enabled: Boolean(taskId && projectId && organizationId),
  });
}

// Create task
export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTaskRequest) => createTask(payload),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: taskKeys.list(
          variables.projectId,
          variables.organizationId
        ),
      });
    },
  });
}

// Update task
export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      payload,
    }: {
      taskId: string;
      payload: UpdateTaskRequest;
    }) => updateTask(taskId, payload),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: taskKeys.list(
          variables.payload.projectId,
          variables.payload.organizationId
        ),
      });

      queryClient.invalidateQueries({
        queryKey: taskKeys.detail(
          variables.taskId,
          variables.payload.projectId,
          variables.payload.organizationId
        ),
      });
    },
  });
}

// Delete task
export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      projectId,
      organizationId,
    }: {
      taskId: string;
      projectId: string;
      organizationId: string;
    }) => deleteTask(taskId, projectId, organizationId),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: taskKeys.list(
          variables.projectId,
          variables.organizationId
        ),
      });

      queryClient.removeQueries({
        queryKey: taskKeys.detail(
          variables.taskId,
          variables.projectId,
          variables.organizationId
        ),
      });
    },
  });
}

// Get tasks across multiple projects in an organization
export function useOrganizationTasks(
  projects: { id: string }[],
  organizationId: string | null
) {
  return useQueries({
    queries: projects.map((project) => ({
      queryKey: organizationId
        ? taskKeys.list(project.id, organizationId)
        : taskKeys.lists(),

      queryFn: () =>
        getProjectTasks(project.id, organizationId!),

      enabled: Boolean(organizationId),
    })),

    combine: (results) => ({
      data: results.flatMap(
        (result) => result.data?.data ?? []
      ),

      isLoading: results.some(
        (result) => result.isLoading
      ),

      isError: results.some(
        (result) => result.isError
      ),

      isFetching: results.some(
        (result) => result.isFetching
      ),
    }),
  });
}