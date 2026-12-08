import apiClient from "@/lib/api-client";

// Team record
export interface Team {
  id: string;
  organization_id: string;
  name: string;
  description: string | null;
  created_by: string;
  created_at: string;
  updated_at?: string;
  member_count: number;
}

// Team member record
export interface TeamMember {
  id: string;
  name: string;
  email: string;
  joined_at: string;
}

// Team membership record
export interface TeamMembership {
  id: string;
  team_id: string;
  organization_id: string;
  user_id: string;
  added_by: string;
  joined_at: string;
}

// API response types
export interface TeamsResponse {
  success: boolean;
  count?: number;
  message?: string;
  data: Team[];
}

export interface TeamResponse {
  success: boolean;
  message?: string;
  data: Team;
}

export interface TeamMembersResponse {
  success: boolean;
  message?: string;
  count?: number;
  data: TeamMember[];
}

export interface TeamMembershipResponse {
  success: boolean;
  message?: string;
  data: TeamMembership;
}

export interface TeamActionResponse {
  success: boolean;
  message: string;
}

// Request types
export interface CreateTeamRequest {
  organizationId: string;
  name: string;
  description?: string;
}

export interface UpdateTeamRequest {
  organizationId: string;
  name: string;
  description?: string | null;
}

export interface TeamMemberRequest {
  organizationId: string;
  userId: string;
}

// GET all organization teams
export async function getOrganizationTeams(
  organizationId: string
): Promise<TeamsResponse> {
  const response = await apiClient.get<TeamsResponse>(
    `/teams/organization/${organizationId}`
  );

  return response.data;
}

// CREATE team
export async function createTeam(
  payload: CreateTeamRequest
): Promise<TeamResponse> {
  const response = await apiClient.post<TeamResponse>(
    "/teams/create-team",
    payload
  );

  return response.data;
}

// UPDATE team
export async function updateTeam(
  teamId: string,
  payload: UpdateTeamRequest
): Promise<TeamResponse> {
  const response = await apiClient.patch<TeamResponse>(
    `/teams/${teamId}`,
    payload
  );

  return response.data;
}

// DELETE team
export async function deleteTeam(
  teamId: string,
  organizationId: string
): Promise<TeamActionResponse> {
  const response = await apiClient.delete<TeamActionResponse>(
    `/teams/${teamId}`,
    {
      params: { organizationId },
    }
  );

  return response.data;
}

// GET all members of a team
export async function getTeamMembers(
  teamId: string,
  organizationId: string
): Promise<TeamMembersResponse> {
  const response = await apiClient.get<TeamMembersResponse>(
    `/teams/${teamId}/organization/${organizationId}/members`
  );

  return response.data;
}

// ADD member to team
export async function addTeamMember(
  teamId: string,
  payload: TeamMemberRequest
): Promise<TeamMembershipResponse> {
  const response = await apiClient.post<TeamMembershipResponse>(
    `/teams/${teamId}/members`,
    payload
  );

  return response.data;
}

// REMOVE member from team
export async function removeTeamMember(
  teamId: string,
  payload: TeamMemberRequest
): Promise<TeamActionResponse> {
  const response = await apiClient.delete<TeamActionResponse>(
    `/teams/${teamId}/members`,
    {
      data: payload,
    }
  );

  return response.data;
}
