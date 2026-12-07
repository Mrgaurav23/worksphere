"use client";

import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";

import Dialog from "@/components/layout/dialog";
import Button from "@/components/ui/button";

import { useDeleteSubtask } from "@/features/subtasks/hooks/use-subtasks";

import type { Subtask } from "@/services/subtasks/subtask.service";

import { getApiErrorMessage } from "@/lib/api-error";

interface DeleteSubtaskDialogProps {
  open: boolean;
  onClose: () => void;
  subtask: Subtask;
  taskId: string;
  projectId: string;
  organizationId: string;
}

export default function DeleteSubtaskDialog({
  open,
  onClose,
  subtask,
  taskId,
  projectId,
  organizationId,
}: DeleteSubtaskDialogProps) {
  const deleteSubtask = useDeleteSubtask();

  const handleDelete = async () => {
    try {
      const response = await deleteSubtask.mutateAsync({
        subtaskId: subtask.id,
        taskId,
        projectId,
        organizationId,
      });

      toast.success(
        response.message || "Subtask deleted successfully"
      );

      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Delete Subtask"
      description="This action cannot be undone."
      maxWidth="sm"
    >
      <div className="space-y-5">
        <div className="rounded-lg border border-[#334155] bg-[#0B1120] p-4">
          <p className="text-sm text-[#94A3B8]">
            Are you sure you want to delete this subtask?
          </p>

          <p className="mt-2 break-words text-sm font-medium text-[#F8FAFC]">
            {subtask.title}
          </p>
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#334155] pt-5 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={deleteSubtask.isPending}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="danger"
            onClick={handleDelete}
            disabled={deleteSubtask.isPending}
          >
            {deleteSubtask.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16} />
                Delete Subtask
              </>
            )}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
