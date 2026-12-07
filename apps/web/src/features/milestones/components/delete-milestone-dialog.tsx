"use client";

import { toast } from "sonner";

import ConfirmDeleteDialog from "@/components/shared/confirm-delete-dialog";

import { useDeleteMilestone } from "@/features/milestones/hooks/use-milestones";
import { getApiErrorMessage } from "@/lib/api-error";

import type { Milestone } from "@/services/milestones/milestone.service";

interface DeleteMilestoneDialogProps {
  open: boolean;
  onClose: () => void;
  onDeleted?: () => void;
  milestone: Milestone;
}

export default function DeleteMilestoneDialog({
  open,
  onClose,
  onDeleted,
  milestone,
}: DeleteMilestoneDialogProps) {
  const deleteMilestone = useDeleteMilestone();

  const handleDelete = async () => {
    try {
      const response = await deleteMilestone.mutateAsync({
        milestoneId: milestone.id,
        projectId: milestone.project_id,
        organizationId: milestone.organization_id,
      });

      toast.success(
        response.message || "Milestone deleted successfully"
      );

      onClose();
      onDeleted?.();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <ConfirmDeleteDialog
      open={open}
      onClose={onClose}
      onConfirm={handleDelete}
      itemName={milestone.name}
      itemType="Milestone"
      isPending={deleteMilestone.isPending}
      warningMessage="This milestone will be permanently deleted."
    />
  );
}
