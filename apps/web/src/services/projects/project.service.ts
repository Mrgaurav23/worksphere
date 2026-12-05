import apiClient from "@/lib/api-client";

// Project status
export type ProjectStatus =
  | "PLANNING"
  | "ACTIVE"
  | "ON_HOLD"
  | "COMPLETED"
  | "CANCELLED";

// Project record
export interface Project {
  id: string;
  organization_id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  start_date: string | null;
  due_date: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

// API response types
export interface ProjectsResponse {
  success: boolean;
  count: number;
  data: Project[];
}

export interface ProjectResponse {
  success: boolean;
  message?: string;
  data: Project;
}

export interface ProjectActionResponse {
  success: boolean;
  message: string;
}

// Request types
export interface CreateProjectRequest {
  organizationId: string;
  name: string;
  description?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
}

export interface UpdateProjectRequest {
  organizationId: string;
  name?: string;
  description?: string | null;
  status?: ProjectStatus;
  startDate?: string | null;
  dueDate?: string | null;
}

// GET all organization projects
export async function getOrganizationProjects(
  organizationId: string
): Promise<ProjectsResponse> {
  const response = await apiClient.get<ProjectsResponse>(
    `/projects/organization/${organizationId}/get-all-projects`
  );

  return response.data;
}

// GET project details
export async function getProjectDetails(
  projectId: string,
  organizationId: string
): Promise<ProjectResponse> {
  const response = await apiClient.get<ProjectResponse>(
    `/projects/${projectId}/organization/${organizationId}/get-project`
  );

  return response.data;
}

// CREATE project
export async function createProject(
  payload: CreateProjectRequest
): Promise<ProjectResponse> {
  const response = await apiClient.post<ProjectResponse>(
    "/projects/project-create",
    payload
  );

  return response.data;
}

// UPDATE project
export async function updateProject(
  projectId: string,
  payload: UpdateProjectRequest
): Promise<ProjectResponse> {
  const { organizationId, ...updateData } = payload;

  const response = await apiClient.patch<ProjectResponse>(
    `/projects/${projectId}/update-project`,
    {
      organizationId,
      ...updateData,
    }
  );

  return response.data;
}

// DELETE project
export async function deleteProject(
  projectId: string,
  organizationId: string
): Promise<ProjectActionResponse> {
  const response = await apiClient.delete<ProjectActionResponse>(
    `/projects/${projectId}/delete-project`,
    {
      params: { organizationId },
    }
  );

  return response.data;
}