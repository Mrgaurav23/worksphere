import apiClient from "@/lib/api-client";
import type { OrganizationRole } from "./organization.service";

// Invitation status
export type InvitationStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "EXPIRED";

// Invitation
export interface OrganizationInvitation {
  id: string;
  organization_id: string;
  email: string;
  role: OrganizationRole;
  status: InvitationStatus;
  invited_by: string;
  invited_by_name?: string;
  expires_at: string;
  accepted_at?: string | null;
  created_at: string;
}

// API response
export interface OrganizationInvitationsResponse {
  success: boolean;
  message: string;
  data: OrganizationInvitation[];
}

export interface OrganizationInvitationResponse {
  success: boolean;
  message: string;
  data: OrganizationInvitation | {
    id: string;
    status: InvitationStatus;
  };
}

// Send invitation request
export interface SendOrganizationInvitationRequest {
  email: string;
  role: Exclude<OrganizationRole, "OWNER">;
}

// Get organization invitations
export async function getOrganizationInvitations(
  organizationId: string
): Promise<OrganizationInvitationsResponse> {
  const response =
    await apiClient.get<OrganizationInvitationsResponse>(
      `/organizations/${organizationId}/invitations`
    );

  return response.data;
}

// Send organization invitation
export async function sendOrganizationInvitation(
  organizationId: string,
  payload: SendOrganizationInvitationRequest
): Promise<OrganizationInvitationResponse> {
  const response =
    await apiClient.post<OrganizationInvitationResponse>(
      `/organizations/${organizationId}/invitations`,
      payload
    );

  return response.data;
}

// Cancel organization invitation
export async function cancelOrganizationInvitation(
  organizationId: string,
  invitationId: string
): Promise<OrganizationInvitationResponse> {
  const response =
    await apiClient.delete<OrganizationInvitationResponse>(
      `/organizations/${organizationId}/invitations/${invitationId}`
    );

  return response.data;
}

// Resend organization invitation
export async function resendOrganizationInvitation(
  organizationId: string,
  invitationId: string
): Promise<OrganizationInvitationResponse> {
  const response =
    await apiClient.post<OrganizationInvitationResponse>(
      `/organizations/${organizationId}/invitations/${invitationId}/resend`
    );

  return response.data;
}
