import apiClient from "@/lib/api-client";

// Milestone status
export type MilestoneStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "BLOCKED";

// Milestone record
export interface Milestone {
  id: string;
  project_id: string;
  organization_id: string;
  name: string;
  description: string | null;
  status: MilestoneStatus;
  due_date: string | null;
  completed_at: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

// API responses
export interface MilestonesResponse {
  success: boolean;
  count: number;
  data: Milestone[];
}

export interface MilestoneResponse {
  success: boolean;
  message?: string;
  data: Milestone;
}

export interface MilestoneActionResponse {
  success: boolean;
  message: string;
}

// Create request
export interface CreateMilestoneRequest {
  projectId: string;
  organizationId: string;
  name: string;
  description?: string | null;
  dueDate?: string | null;
}

// Update request
export interface UpdateMilestoneRequest {
  projectId: string;
  organizationId: string;
  name?: string;
  description?: string | null;
  status?: MilestoneStatus;
  dueDate?: string | null;
}

// Get all milestones of a project
export async function getProjectMilestones(
  projectId: string,
  organizationId: string
): Promise<MilestonesResponse> {
  const response = await apiClient.get<MilestonesResponse>(
    `/milestones/project/${projectId}/organization/${organizationId}/get-all-milestones`
  );

  return response.data;
}

// Get milestone details
export async function getMilestoneDetails(
  milestoneId: string,
  projectId: string,
  organizationId: string
): Promise<MilestoneResponse> {
  const response = await apiClient.get<MilestoneResponse>(
    `/milestones/${milestoneId}/project/${projectId}/organization/${organizationId}/get-milestone`
  );

  return response.data;
}

// Create milestone
export async function createMilestone(
  payload: CreateMilestoneRequest
): Promise<MilestoneResponse> {
  const response = await apiClient.post<MilestoneResponse>(
    "/milestones/milestone-create",
    payload
  );

  return response.data;
}

// Update milestone
export async function updateMilestone(
  milestoneId: string,
  payload: UpdateMilestoneRequest
): Promise<MilestoneResponse> {
  const response = await apiClient.patch<MilestoneResponse>(
    `/milestones/${milestoneId}/update-milestone`,
    payload
  );

  return response.data;
}

// Delete milestone
export async function deleteMilestone(
  milestoneId: string,
  projectId: string,
  organizationId: string
): Promise<MilestoneActionResponse> {
  const response = await apiClient.delete<MilestoneActionResponse>(
    `/milestones/${milestoneId}/delete-milestone`,
    {
      params: {
        projectId,
        organizationId,
      },
    }
  );

  return response.data;
}