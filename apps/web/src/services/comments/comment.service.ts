import apiClient from "@/lib/api-client";

// Comment record
export interface TaskComment {
  id: string;
  task_id: string;
  organization_id: string;
  user_id: string;
  user_name: string;
  content: string;
  created_at: string;
  updated_at: string;
}

// API responses
export interface CommentsResponse {
  success: boolean;
  message: string;
  data: TaskComment[];
}

export interface CommentResponse {
  success: boolean;
  message: string;
  data: TaskComment;
}

export interface DeleteCommentResponse {
  success: boolean;
  successMessage: string;
}

// Request types
export interface CreateCommentRequest {
  taskId: string;
  projectId: string;
  organizationId: string;
  content: string;
}

export interface UpdateCommentRequest {
  projectId: string;
  organizationId: string;
  content: string;
}

// Get all comments of a task
export async function getTaskComments(
  taskId: string,
  projectId: string,
  organizationId: string
): Promise<CommentsResponse> {
  const response = await apiClient.get<CommentsResponse>(
    `/comments/task/${taskId}/organization/${organizationId}/get-all-comments`,
    {
      params: {
        projectId,
      },
    }
  );

  return response.data;
}

// Create comment
export async function createComment(
  payload: CreateCommentRequest
): Promise<CommentResponse> {
  const response = await apiClient.post<CommentResponse>(
    "/comments/comment-create",
    payload
  );

  return response.data;
}

// Update comment
export async function updateComment(
  commentId: string,
  taskId: string,
  payload: UpdateCommentRequest
): Promise<CommentResponse> {
  const response = await apiClient.patch<CommentResponse>(
    `/comments/${commentId}/task/${taskId}/update-comment`,
    payload
  );

  return response.data;
}

// Delete comment
export async function deleteComment(
  commentId: string,
  taskId: string,
  projectId: string,
  organizationId: string
): Promise<DeleteCommentResponse> {
  const response = await apiClient.delete<DeleteCommentResponse>(
    `/comments/${commentId}/task/${taskId}/delete-comment`,
    {
      params: {
        projectId,
        organizationId,
      },
    }
  );

  return response.data;
}
