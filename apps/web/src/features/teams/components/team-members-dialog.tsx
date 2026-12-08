"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

import Dialog from "@/components/layout/dialog";
import { Avatar } from "@/components/layout/avatar";
import Button from "@/components/ui/button";
import QueryState from "@/components/shared/query-state";

import { useTeamMembers } from "@/features/teams/hooks/use-teams";
import RemoveTeamMemberDialog from "@/features/teams/components/remove-team-member-dialog";

import type {
  Team,
  TeamMember,
} from "@/services/teams/team.service";

interface TeamMembersDialogProps {
  open: boolean;
  onClose: () => void;
  team: Team;
}

export default function TeamMembersDialog({
  open,
  onClose,
  team,
}: TeamMembersDialogProps) {
  const [removingMember, setRemovingMember] =
    useState<TeamMember | null>(null);

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useTeamMembers(team.id, team.organization_id);

  const members = data?.data ?? [];

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        title={`${team.name} Members`}
        description={`${members.length} members in this team`}
        maxWidth="lg"
      >
        <QueryState
          isLoading={isLoading}
          isError={isError}
          isEmpty={!isLoading && !isError && members.length === 0}
          loadingMessage="Loading team members..."
          errorMessage="Failed to load team members."
          emptyMessage="No members have been added to this team yet."
          onRetry={() => void refetch()}
        />

        {!isLoading && !isError && members.length > 0 && (
          <div className="space-y-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-[#334155] p-3"
              >
                <Avatar name={member.name} size="md" />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#F8FAFC]">
                    {member.name}
                  </p>

                  <p className="truncate text-xs text-[#94A3B8]">
                    {member.email}
                  </p>
                </div>

                <p className="shrink-0 text-xs text-[#94A3B8]">
                  Joined{" "}
                  {new Date(member.joined_at).toLocaleDateString(
                    "en-IN",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }
                  )}
                </p>

                <Button
                  type="button"
                  variant="danger"
                  onClick={() => setRemovingMember(member)}
                >
                  <Trash2 size={15} />
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}
      </Dialog>

      {removingMember && (
        <RemoveTeamMemberDialog
          open={Boolean(removingMember)}
          team={team}
          member={removingMember}
          onClose={() => setRemovingMember(null)}
        />
      )}
    </>
  );
}
