"use client";

import { useState } from "react";

import ConfirmDeleteDialog from "@/components/shared/confirm-delete-dialog";

import { useRemoveTeamMember } from "@/features/teams/hooks/use-teams";

import type {
  Team,
  TeamMember,
} from "@/services/teams/team.service";

interface RemoveTeamMemberDialogProps {
  open: boolean;
  onClose: () => void;
  team: Team;
  member: TeamMember;
}

export default function RemoveTeamMemberDialog({
  open,
  onClose,
  team,
  member,
}: RemoveTeamMemberDialogProps) {
  const [errorMessage, setErrorMessage] = useState("");

  const removeMemberMutation = useRemoveTeamMember();

  const handleClose = () => {
    if (removeMemberMutation.isPending) return;

    setErrorMessage("");
    removeMemberMutation.reset();
    onClose();
  };

  const handleRemoveMember = async () => {
    setErrorMessage("");

    try {
      await removeMemberMutation.mutateAsync({
        teamId: team.id,
        payload: {
          organizationId: team.organization_id,
          userId: member.id,
        },
      });

      handleClose();
    } catch (error) {
      console.error("Remove team member error:", error);
      setErrorMessage("Failed to remove team member. Please try again.");
    }
  };

  return (
    <>
      <ConfirmDeleteDialog
        open={open}
        onClose={handleClose}
        onConfirm={handleRemoveMember}
        itemName={member.name}
        itemType="Team Member"
        isPending={removeMemberMutation.isPending}
        warningMessage={`This will remove ${member.name} from ${team.name}. They will remain a member of the organization.`}
      />

      {errorMessage && (
        <p className="mt-2 text-sm text-red-400">
          {errorMessage}
        </p>
      )}
    </>
  );
}
