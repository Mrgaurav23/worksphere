"use client";

import { Building2, Users, Plus } from "lucide-react";

import Button from "@/components/ui/button";
import PageHeader from "@/components/layout/page-header";
import StatCard from "@/components/layout/stat-card";
import { Card, CardContent } from "@/components/layout/card";
import DataTable from "@/components/layout/data-table";
import QueryState from "@/components/shared/query-state";

import InviteMemberDialog from "@/features/organizations/components/invite-member-dialog";
import OrganizationInvitationsTable from "@/features/organizations/components/organization-invitations-table";

import { useOrganizationMembers } from "@/features/organizations/hooks/use-organization-members";
import { useAppSelector } from "@/redux/hooks";

import type { OrganizationMember } from "@/services/organizations/organization.service";

import { useState } from "react";

export default function OrganizationClient() {
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  // Active organization
  const activeOrganization = useAppSelector((state) =>
    state.organization.organizations.find(
      (organization) =>
        organization.id === state.organization.activeOrganizationId
    )
  );

  const organizationId = activeOrganization?.id ?? null;

  // Organization permissions
  const canManageOrganization = [
    "OWNER",
    "ORG_ADMIN",
  ].includes(activeOrganization?.role ?? "");

  // Fetch organization members
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useOrganizationMembers(organizationId ?? "");

  const members = data?.data ?? [];

  // Members table columns
  const columns = [
    {
      key: "name",
      header: "Member Name",
      render: (member: OrganizationMember) => (
        <span className="font-medium">{member.name}</span>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (member: OrganizationMember) => member.email,
    },
    {
      key: "role",
      header: "Organization Role",
      render: (member: OrganizationMember) => (
        <span>{member.role.replaceAll("_", " ")}</span>
      ),
    },
    {
      key: "joined_at",
      header: "Joined At",
      render: (member: OrganizationMember) =>
        new Date(member.joined_at).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
    },
  ];

  // No organization selected
  if (!organizationId) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <Building2 size={40} className="mb-4 text-[#64748B]" />

        <h2 className="text-lg font-semibold text-[#F8FAFC]">
          No organization selected
        </h2>

        <p className="mt-2 text-sm text-[#94A3B8]">
          Select an organization to manage its members.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organization"
        description={`Manage members and invitations for ${activeOrganization?.name ?? "your organization"}.`}
        action={
          canManageOrganization ? (
            <Button onClick={() => setIsInviteOpen(true)}>
              <Plus size={16} />
              Invite Member
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          title="Total Members"
          value={members.length}
          icon={<Users size={18} />}
          description="Active organization members"
        />

        <StatCard
          title="Organization Role"
          value={activeOrganization?.role?.replaceAll("_", " ") ?? "—"}
          icon={<Building2 size={18} />}
          description="Your current access level"
        />
      </div>

      {/* Organization Members */}
      <Card>
        <CardContent className="p-5">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-[#F8FAFC]">
              Organization Members
            </h2>

            <p className="mt-1 text-sm text-[#94A3B8]">
              {members.length} members found
            </p>
          </div>

          {isLoading || isError || members.length === 0 ? (
            <QueryState
              isLoading={isLoading}
              isError={isError}
              isEmpty={!isLoading && !isError && members.length === 0}
              loadingMessage="Loading organization members..."
              errorMessage="Failed to load organization members."
              emptyMessage="No organization members found."
              onRetry={() => void refetch()}
            />
          ) : (
            <DataTable
              columns={columns}
              data={members}
              getRowKey={(member) => member.id}
            />
          )}
        </CardContent>
      </Card>

      {/* Organization Invitations */}
      {canManageOrganization && (
        <Card>
          <CardContent className="p-5">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-[#F8FAFC]">
                Organization Invitations
              </h2>

              <p className="mt-1 text-sm text-[#94A3B8]">
                Manage pending and previous member invitations.
              </p>
            </div>

            <OrganizationInvitationsTable
              organizationId={organizationId}
            />
          </CardContent>
        </Card>
      )}

      {/* Invite Member Dialog */}
      {canManageOrganization && (
        <InviteMemberDialog
          open={isInviteOpen}
          onClose={() => setIsInviteOpen(false)}
          organizationId={organizationId}
        />
      )}
    </div>
  );
}
