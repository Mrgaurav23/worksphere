import apiClient from "@/lib/api-client";

// Task status
export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "COMPLETED"
  | "CANCELLED";

// Task priority
export type TaskPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "URGENT";

// Task record
export interface Task {
  id: string;
  organization_id: string;
  project_id: string;
  milestone_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigned_to: string | null;
  created_by: string;
  start_date: string | null;
  due_date: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

// API responses
export interface TasksResponse {
  success: boolean;
  count: number;
  data: Task[];
}

export interface TaskResponse {
  success: boolean;
  message?: string;
  data: Task;
}

export interface TaskActionResponse {
  success: boolean;
  message: string;
}

// Create task request
export interface CreateTaskRequest {
  projectId: string;
  organizationId: string;
  milestoneId?: string | null;
  title: string;
  description?: string | null;
  priority?: TaskPriority;
  assignedTo?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
}

// Update task request
export interface UpdateTaskRequest {
  projectId: string;
  organizationId: string;
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  milestoneId?: string | null;
  assignedTo?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
}

// GET all project tasks
export async function getProjectTasks(
  projectId: string,
  organizationId: string
): Promise<TasksResponse> {
  const response = await apiClient.get<TasksResponse>(
    `/tasks/project/${projectId}/organization/${organizationId}/get-all-tasks`
  );

  return response.data;
}

// GET task details
export async function getTaskDetails(
  taskId: string,
  projectId: string,
  organizationId: string
): Promise<TaskResponse> {
  const response = await apiClient.get<TaskResponse>(
    `/tasks/${taskId}/project/${projectId}/organization/${organizationId}/get-task`
  );

  return response.data;
}

// CREATE task
export async function createTask(
  payload: CreateTaskRequest
): Promise<TaskResponse> {
  const response = await apiClient.post<TaskResponse>(
    "/tasks/task-create",
    payload
  );

  return response.data;
}

// UPDATE task
export async function updateTask(
  taskId: string,
  payload: UpdateTaskRequest
): Promise<TaskResponse> {
  const response = await apiClient.patch<TaskResponse>(
    `/tasks/${taskId}/update-task`,
    payload
  );

  return response.data;
}

// DELETE task
export async function deleteTask(
  taskId: string,
  projectId: string,
  organizationId: string
): Promise<TaskActionResponse> {
  const response = await apiClient.delete<TaskActionResponse>(
    `/tasks/${taskId}/delete-task`,
    {
      params: {
        projectId,
        organizationId,
      },
    }
  );

  return response.data;
}