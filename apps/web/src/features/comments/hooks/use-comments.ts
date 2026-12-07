import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createComment,
  deleteComment,
  getTaskComments,
  updateComment,
  type CreateCommentRequest,
  type UpdateCommentRequest,
} from "@/services/comments/comment.service";

// Query keys
export const commentKeys = {
  all: ["comments"] as const,

  lists: () => [...commentKeys.all, "list"] as const,

  list: (
    taskId: string,
    projectId: string,
    organizationId: string
  ) =>
    [
      ...commentKeys.lists(),
      taskId,
      projectId,
      organizationId,
    ] as const,
};

// Get all comments of a task
export function useComments(
  taskId: string | null,
  projectId: string | null,
  organizationId: string | null
) {
  return useQuery({
    queryKey:
      taskId && projectId && organizationId
        ? commentKeys.list(taskId, projectId, organizationId)
        : commentKeys.lists(),

    queryFn: () =>
      getTaskComments(taskId!, projectId!, organizationId!),

    enabled: Boolean(taskId && projectId && organizationId),
  });
}

// Create comment
export function useCreateComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCommentRequest) =>
      createComment(payload),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: commentKeys.list(
          variables.taskId,
          variables.projectId,
          variables.organizationId
        ),
      });
    },
  });
}

// Update comment
export function useUpdateComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      commentId,
      taskId,
      payload,
    }: {
      commentId: string;
      taskId: string;
      payload: UpdateCommentRequest;
    }) =>
      updateComment(commentId, taskId, payload),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: commentKeys.list(
          variables.taskId,
          variables.payload.projectId,
          variables.payload.organizationId
        ),
      });
    },
  });
}

// Delete comment
export function useDeleteComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      commentId,
      taskId,
      projectId,
      organizationId,
    }: {
      commentId: string;
      taskId: string;
      projectId: string;
      organizationId: string;
    }) =>
      deleteComment(
        commentId,
        taskId,
        projectId,
        organizationId
      ),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: commentKeys.list(
          variables.taskId,
          variables.projectId,
          variables.organizationId
        ),
      });
    },
  });
}
