"use client";

import { toast } from "sonner";

import ConfirmDeleteDialog from "@/components/shared/confirm-delete-dialog";

import { useDeleteProject } from "@/features/projects/hooks/use-projects";
import { getApiErrorMessage } from "@/lib/api-error";

import type { Project } from "@/services/projects/project.service";

interface DeleteProjectDialogProps {
  open: boolean;
  onClose: () => void;
  onDeleted?: () => void;
  project: Project;
}

export default function DeleteProjectDialog({
  open,
  onClose,
  onDeleted,
  project,
}: DeleteProjectDialogProps) {
  const deleteProject = useDeleteProject();

  const handleDelete = async () => {
    try {
      const response = await deleteProject.mutateAsync({
        projectId: project.id,
        organizationId: project.organization_id,
      });

      toast.success(
        response.message || "Project deleted successfully"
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
      itemName={project.name}
      itemType="Project"
      isPending={deleteProject.isPending}
      warningMessage="This operation may also affect associated project data."
    />
  );
}
