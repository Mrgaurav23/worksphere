"use client";

import { useState } from "react";
import { Plus, Users, Pencil, Trash2 , Eye} from "lucide-react";

import Button from "@/components/ui/button";
import PageHeader from "@/components/layout/page-header";
import StatCard from "@/components/layout/stat-card";
import { Card, CardContent } from "@/components/layout/card";
import DataTable from "@/components/layout/data-table";
import QueryState from "@/components/shared/query-state";

import CreateTeamDialog from "@/features/teams/components/create-team-dialog";
import EditTeamDialog from "@/features/teams/components/edit-team-dialog";
import DeleteTeamDialog from "@/features/teams/components/delete-team-dialog";
import TeamMembersDialog from "@/features/teams/components/team-members-dialog";
import AddTeamMemberDialog from "@/features/teams/components/add-team-member-dialog";

import { useTeams } from "@/features/teams/hooks/use-teams";
import type { Team } from "@/services/teams/team.service";
import { useAppSelector } from "@/redux/hooks";

export default function TeamsClient() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [deletingTeam, setDeletingTeam] = useState<Team | null>(null);
  const [viewingTeam, setViewingTeam] = useState<Team | null>(null);
  const [addingMemberTeam, setAddingMemberTeam] = useState<Team | null>(null);

  // Active organization
  const activeOrganization = useAppSelector((state) =>
    state.organization.organizations.find(
      (organization) =>
        organization.id === state.organization.activeOrganizationId
    )
  );

  const organizationId = activeOrganization?.id ?? null;

  // Team management permissions
  const canManageTeams = [
    "OWNER",
    "ORG_ADMIN",
    "PROJECT_MANAGER",
  ].includes(activeOrganization?.role ?? "");

  // Fetch teams
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useTeams(organizationId ?? "");

  const teams = data?.data ?? [];

  // Statistics
  const totalMembers = teams.reduce(
    (total, team) => total + (team.member_count ?? 0),
    0
  );

  // Table columns
  const columns = [
    {
      key: "name",
      header: "Team Name",
      render: (team: Team) => team.name,
    },
    {
      key: "description",
      header: "Description",
      render: (team: Team) =>
        team.description || "No description",
    },
    {
      key: "members",
      header: "Members",
      render: (team: Team) => team.member_count ?? 0,
    },
    {
      key: "created_at",
      header: "Created At",
      render: (team: Team) =>
        new Date(team.created_at).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
    },
    {
      key: "actions",
      header: "Actions",
      render: (team: Team) =>
        canManageTeams ? (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setViewingTeam(team)}
            >
              <Eye size={15} />
              View Members
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddingMemberTeam(team)}
            >
            <Plus size={15} />
               Add Member
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingTeam(team)}
            >
              <Pencil size={15} />
              Edit
            </Button>

            <Button
              type="button"
              variant="danger"
              onClick={() => setDeletingTeam(team)}
            >
              <Trash2 size={15} />
              Delete
            </Button>
          </div>
        ) : (
          <span>-</span>
        ),
    },
  ];

  // No organization selected
  if (!organizationId) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <Users size={40} className="mb-4 text-[#64748B]" />

        <h2 className="text-lg font-semibold text-[#F8FAFC]">
          No organization selected
        </h2>

        <p className="mt-2 text-sm text-[#94A3B8]">
          Select an organization to view its teams.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teams"
        description="Manage your organization teams and members."
        action={
          canManageTeams ? (
            <Button onClick={() => setIsCreateOpen(true)}>
              <Plus size={16} />
              Create Team
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          title="Total Teams"
          value={teams.length}
          icon={<Users size={18} />}
          description="Across this organization"
        />

        <StatCard
          title="Total Team Members"
          value={totalMembers}
          icon={<Users size={18} />}
          description="Across all teams"
        />
      </div>

      <Card>
        <CardContent className="p-5">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-[#F8FAFC]">
              All Teams
            </h2>

            <p className="mt-1 text-sm text-[#94A3B8]">
              {teams.length} teams found
            </p>
          </div>

          {isLoading || isError || teams.length === 0 ? (
            <QueryState
              isLoading={isLoading}
              isError={isError}
              isEmpty={!isLoading && !isError && teams.length === 0}
              loadingMessage="Loading teams..."
              errorMessage="Failed to load teams."
              emptyMessage="No teams found. Create your first team to get started."
              onRetry={() => void refetch()}
            />
          ) : (
            <DataTable
              columns={columns}
              data={teams}
              getRowKey={(team) => team.id}
            />
          )}
        </CardContent>
      </Card>

      {canManageTeams && (
        <>
          <CreateTeamDialog
            open={isCreateOpen}
            onClose={() => setIsCreateOpen(false)}
            organizationId={organizationId}
          />

          {editingTeam && (
            <EditTeamDialog
              open={Boolean(editingTeam)}
              team={editingTeam}
              onClose={() => setEditingTeam(null)}
            />
          )}

          {deletingTeam && (
            <DeleteTeamDialog
              open={Boolean(deletingTeam)}
              team={deletingTeam}
              onClose={() => setDeletingTeam(null)}
            />
          )}

          {viewingTeam && (
            <TeamMembersDialog
                open={Boolean(viewingTeam)}
                team={viewingTeam}
                onClose={() => setViewingTeam(null)}
            />
           )}

           {addingMemberTeam && (
             <AddTeamMemberDialog
                open={Boolean(addingMemberTeam)}
                team={addingMemberTeam}
                onClose={() => setAddingMemberTeam(null)}
              />
           )}
        </>
      )}
    </div>
  );
}
