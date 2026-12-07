import apiClient from "@/lib/api-client";

// Subtask record
export interface Subtask {
  id: string;
  task_id: string;
  organization_id: string;
  title: string;
  is_completed: boolean;
  created_by: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

// API responses
export interface SubtasksResponse {
  success: boolean;
  count: number;
  data: Subtask[];
}

export interface SubtaskResponse {
  success: boolean;
  message: string;
  data: Subtask;
}

export interface SubtaskActionResponse {
  success: boolean;
  message: string;
}

// Create subtask request
export interface CreateSubtaskRequest {
  taskId: string;
  projectId: string;
  organizationId: string;
  title: string;
}

// Update subtask request
export interface UpdateSubtaskRequest {
  projectId: string;
  organizationId: string;
  title: string;
}

// Get all subtasks
export async function getTaskSubtasks(
  taskId: string,
  projectId: string,
  organizationId: string
): Promise<SubtasksResponse> {
  const response = await apiClient.get<SubtasksResponse>(
    `/subtasks/task/${taskId}/get-all-subtasks`,
    {
      params: {
        projectId,
        organizationId,
      },
    }
  );

  return response.data;
}

// Create subtask
export async function createSubtask(
  payload: CreateSubtaskRequest
): Promise<SubtaskResponse> {
  const response = await apiClient.post<SubtaskResponse>(
    "/subtasks/subtask-create",
    payload
  );

  return response.data;
}

// Update subtask title
export async function updateSubtask(
  subtaskId: string,
  taskId: string,
  payload: UpdateSubtaskRequest
): Promise<SubtaskResponse> {
  const response = await apiClient.patch<SubtaskResponse>(
    `/subtasks/${subtaskId}/task/${taskId}/update-subtask`,
    payload
  );

  return response.data;
}

// Toggle subtask completion
export async function toggleSubtaskCompletion(
  subtaskId: string,
  taskId: string,
  projectId: string,
  organizationId: string
): Promise<SubtaskResponse> {
  const response = await apiClient.patch<SubtaskResponse>(
    `/subtasks/${subtaskId}/task/${taskId}/toggle-completion`,
    {},
    {
      params: {
        projectId,
        organizationId,
      },
    }
  );

  return response.data;
}

// Delete subtask
export async function deleteSubtask(
  subtaskId: string,
  taskId: string,
  projectId: string,
  organizationId: string
): Promise<SubtaskActionResponse> {
  const response = await apiClient.delete<SubtaskActionResponse>(
    `/subtasks/${subtaskId}/task/${taskId}/delete-subtask`,
    {
      params: {
        projectId,
        organizationId,
      },
    }
  );

  return response.data;
}
