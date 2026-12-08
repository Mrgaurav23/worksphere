"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getOrganizationInvitations,
  sendOrganizationInvitation,
  cancelOrganizationInvitation,
  resendOrganizationInvitation,
  type SendOrganizationInvitationRequest,
} from "@/services/organizations/organization-invitation.service";

// Invitation query keys
export const organizationInvitationKeys = {
  all: ["organization-invitations"] as const,

  list: (organizationId: string) =>
    [...organizationInvitationKeys.all, organizationId] as const,
};

// Fetch organization invitations
export function useOrganizationInvitations(
  organizationId: string | null
) {
  return useQuery({
    queryKey: organizationInvitationKeys.list(
      organizationId ?? ""
    ),
    queryFn: () => getOrganizationInvitations(organizationId!),
    enabled: Boolean(organizationId),
  });
}

// Send organization invitation
export function useSendOrganizationInvitation(
  organizationId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SendOrganizationInvitationRequest) =>
      sendOrganizationInvitation(organizationId, payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: organizationInvitationKeys.list(organizationId),
      });
    },
  });
}

// Cancel organization invitation
export function useCancelOrganizationInvitation(
  organizationId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invitationId: string) =>
      cancelOrganizationInvitation(organizationId, invitationId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: organizationInvitationKeys.list(organizationId),
      });
    },
  });
}

// Resend organization invitation
export function useResendOrganizationInvitation(
  organizationId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invitationId: string) =>
      resendOrganizationInvitation(organizationId, invitationId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: organizationInvitationKeys.list(organizationId),
      });
    },
  });
}
