"use client";

import { useState } from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import Dialog from "@/components/layout/dialog";
import Button from "@/components/ui/button";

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
  const [confirmation, setConfirmation] = useState("");

  const handleDelete = async () => {
    if (confirmation !== project.name) return;

    try {
      const response = await deleteProject.mutateAsync({
        projectId: project.id,
        organizationId: project.organization_id,
      });

      toast.success(
        response.message || "Project deleted successfully"
      );

      setConfirmation("");
      onClose();
      onDeleted?.();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const handleClose = () => {
    if (deleteProject.isPending) return;

    setConfirmation("");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Delete Project"
      description="This action cannot be undone."
      maxWidth="md"
    >
      <div className="space-y-5">
        <div className="flex gap-3 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-4">
          <AlertTriangle
            size={22}
            className="shrink-0 text-[#EF4444]"
          />

          <div>
            <p className="font-medium text-[#F8FAFC]">
              Are you sure you want to delete this project?
            </p>

            <p className="mt-1 text-sm text-[#94A3B8]">
              You are about to delete{" "}
              <span className="font-semibold text-[#F8FAFC]">
                {project.name}
              </span>
              . This operation may also affect associated project data.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="delete-project-confirmation"
            className="mb-2 block text-sm font-medium text-[#F8FAFC]"
          >
            Type <span className="text-[#EF4444]">{project.name}</span>{" "}
            to confirm deletion.
          </label>

          <input
            id="delete-project-confirmation"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            placeholder="Enter project name"
            disabled={deleteProject.isPending}
            className="h-10 w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 text-sm text-[#F8FAFC] outline-none placeholder:text-[#64748B] focus:border-[#EF4444]"
          />
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#334155] pt-5 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={deleteProject.isPending}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="danger"
            disabled={
              confirmation !== project.name ||
              deleteProject.isPending
            }
            onClick={handleDelete}
          >
            {deleteProject.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16} />
                Delete Project
              </>
            )}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
