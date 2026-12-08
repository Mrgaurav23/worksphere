"use client";

import { useState } from "react";
import { RefreshCw, XCircle } from "lucide-react";

import DataTable from "@/components/layout/data-table";
import Badge from "@/components/layout/badge";
import Button from "@/components/ui/button";
import ConfirmDeleteDialog from "@/components/shared/confirm-delete-dialog";

import {
  useOrganizationInvitations,
  useCancelOrganizationInvitation,
  useResendOrganizationInvitation,
} from "@/features/organizations/hooks/use-organization-invitations";

import type {
  OrganizationInvitation,
  InvitationStatus,
} from "@/services/organizations/organization-invitation.service";

interface OrganizationInvitationsTableProps {
  organizationId: string;
}

function getStatusVariant(status: InvitationStatus) {
  switch (status) {
    case "PENDING":
      return "warning";
    case "ACCEPTED":
      return "success";
    case "REJECTED":
      return "danger";
    case "EXPIRED":
      return "default";
    default:
      return "default";
  }
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function OrganizationInvitationsTable({
  organizationId,
}: OrganizationInvitationsTableProps) {
  const [selectedInvitation, setSelectedInvitation] =
    useState<OrganizationInvitation | null>(null);

  const invitationsQuery = useOrganizationInvitations(organizationId);

  const cancelInvitation =
    useCancelOrganizationInvitation(organizationId);

  const resendInvitation =
    useResendOrganizationInvitation(organizationId);

  const invitations = invitationsQuery.data?.data ?? [];

  const handleCancel = async () => {
    if (!selectedInvitation) return;

    try {
      await cancelInvitation.mutateAsync(selectedInvitation.id);
      setSelectedInvitation(null);
    } catch {
      // Mutation error is retained by React Query.
    }
  };

  const handleResend = async (invitationId: string) => {
    try {
      await resendInvitation.mutateAsync(invitationId);
    } catch {
      // Mutation error is retained by React Query.
    }
  };

  const columns = [
    {
      key: "email",
      header: "Email",
      render: (invitation: OrganizationInvitation) => (
        <span className="font-medium">
          {invitation.email}
        </span>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (invitation: OrganizationInvitation) => (
        <span>
          {invitation.role.replaceAll("_", " ")}
        </span>
      ),
    },
    {
      key: "invitedBy",
      header: "Invited By",
      render: (invitation: OrganizationInvitation) => (
        <span>{invitation.invited_by_name ?? "—"}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (invitation: OrganizationInvitation) => (
        <Badge variant={getStatusVariant(invitation.status)}>
          {invitation.status}
        </Badge>
      ),
    },
    {
      key: "expiresAt",
      header: "Expires",
      render: (invitation: OrganizationInvitation) => (
        <span className="text-[#94A3B8]">
          {formatDate(invitation.expires_at)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (invitation: OrganizationInvitation) => {
        const isPending = invitation.status === "PENDING";
        const isExpired = invitation.status === "EXPIRED";

        return (
          <div className="flex justify-end gap-2">
            {(isPending || isExpired) && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={resendInvitation.isPending}
                  onClick={() => handleResend(invitation.id)}
                >
                  <RefreshCw size={14} />
                  Resend
                </Button>

                {isPending && (
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => setSelectedInvitation(invitation)}
                    disabled={cancelInvitation.isPending}
                  >
                    <XCircle size={14} />
                    Cancel
                  </Button>
                )}
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <div className="space-y-3">
        {invitationsQuery.isError && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-3">
            <p className="text-sm text-red-400">
              {invitationsQuery.error instanceof Error
                ? invitationsQuery.error.message
                : "Failed to load invitations."}
            </p>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => invitationsQuery.refetch()}
            >
              Retry
            </Button>
          </div>
        )}

        {resendInvitation.isError && (
          <p role="alert" className="text-sm text-red-400">
            {resendInvitation.error instanceof Error
              ? resendInvitation.error.message
              : "Failed to resend invitation."}
          </p>
        )}

        <DataTable
          columns={columns}
          data={invitations}
          getRowKey={(invitation) => invitation.id}
          isLoading={invitationsQuery.isLoading}
          emptyMessage="No invitations found."
        />
      </div>

      <ConfirmDeleteDialog
        open={Boolean(selectedInvitation)}
        onClose={() => setSelectedInvitation(null)}
        onConfirm={handleCancel}
        itemName={selectedInvitation?.email ?? ""}
        itemType="Invitation"
        isPending={cancelInvitation.isPending}
        warningMessage="The invitation link will no longer be usable."
      />

      {cancelInvitation.isError && (
        <p role="alert" className="mt-3 text-sm text-red-400">
          {cancelInvitation.error instanceof Error
            ? cancelInvitation.error.message
            : "Failed to cancel invitation."}
        </p>
      )}
    </>
  );
}
