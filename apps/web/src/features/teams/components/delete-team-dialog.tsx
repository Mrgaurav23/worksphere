"use client";

import { useEffect } from "react";
import ConfirmDeleteDialog from "@/components/shared/confirm-delete-dialog";
import { useDeleteTeam } from "@/features/teams/hooks/use-teams";
import type { Team } from "@/services/teams/team.service";

interface DeleteTeamDialogProps {
  open: boolean;
  onClose: () => void;
  team: Team;
}

export default function DeleteTeamDialog({
  open,
  onClose,
  team,
}: DeleteTeamDialogProps) {
  const deleteTeamMutation = useDeleteTeam();

  useEffect(() => {
    if (!open) {
      deleteTeamMutation.reset();
    }
  }, [open]);

  const handleDeleteTeam = async () => {
    try {
      await deleteTeamMutation.mutateAsync({
        teamId: team.id,
        organizationId: team.organization_id,
      });

      onClose();
    } catch {
      // Mutation error is handled below.
    }
  };

  return (
    <>
      <ConfirmDeleteDialog
        open={open}
        onClose={onClose}
        onConfirm={handleDeleteTeam}
        itemName={team.name}
        itemType="Team"
        isPending={deleteTeamMutation.isPending}
        warningMessage="All members associated with this team will also be removed from the team."
      />

      {deleteTeamMutation.isError && open && (
        <p role="alert" className="text-sm text-red-500">
          Team deletion failed. Please try again.
        </p>
      )}
    </>
  );
}
