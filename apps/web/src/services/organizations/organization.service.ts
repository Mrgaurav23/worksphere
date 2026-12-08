import apiClient from "@/lib/api-client";

// Organization role
export type OrganizationRole =
  | "OWNER"
  | "ORG_ADMIN"
  | "PROJECT_MANAGER"
  | "TEAM_MEMBER"
  | "AUDITOR";

// Organization
export interface Organization {
  id: string;
  name: string;
  slug: string;
  role: OrganizationRole;
  status?: "ACTIVE" | "SUSPENDED";
  joined_at?: string;
}

// API responses
export interface OrganizationsResponse {
  success: boolean;
  message: string;
  data: Organization[];
}

export interface OrganizationResponse {
  success: boolean;
  message: string;
  data: Organization;
}

// Create organization request
export interface CreateOrganizationRequest {
  name: string;
}

// Get logged-in user's organizations
export async function getUserOrganizations(): Promise<OrganizationsResponse> {
  const response = await apiClient.get<OrganizationsResponse>(
    "/organizations/get-user-org"
  );

  return response.data;
}

// Create organization
export async function createOrganization(
  payload: CreateOrganizationRequest
): Promise<OrganizationResponse> {
  const response = await apiClient.post<OrganizationResponse>(
    "/organizations/create-org",
    payload
  );

  return response.data;
}

export interface OrganizationMember {
  id: string;
  name: string;
  email: string;
  role: OrganizationRole;
  joined_at: string;
}

export interface OrganizationMembersResponse {
  success: boolean;
  message: string;
  data: OrganizationMember[];
}

export async function getOrganizationMembers(
  organizationId: string
) {
  const response =
    await apiClient.get<OrganizationMembersResponse>(
      `/organizations/${organizationId}/members`
    );

  return response.data;
}