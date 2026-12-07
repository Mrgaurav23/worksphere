"use client";

import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";

import Dialog from "@/components/layout/dialog";
import Button from "@/components/ui/button";

import { useDeleteAttachment } from "@/features/attachments/hooks/use-attachments";

import type { TaskAttachment } from "@/services/attachments/attachment.service";

import { getApiErrorMessage } from "@/lib/api-error";

interface DeleteAttachmentDialogProps {
  open: boolean;
  onClose: () => void;
  attachment: TaskAttachment;
  taskId: string;
  projectId: string;
  organizationId: string;
}

export default function DeleteAttachmentDialog({
  open,
  onClose,
  attachment,
  taskId,
  projectId,
  organizationId,
}: DeleteAttachmentDialogProps) {
  const deleteAttachment = useDeleteAttachment();

  const handleDelete = async () => {
    try {
      const response = await deleteAttachment.mutateAsync({
        attachmentId: attachment.id,
        taskId,
        projectId,
        organizationId,
      });

      toast.success(
        response.message || "Attachment deleted successfully."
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
      title="Delete Attachment"
      description="This action cannot be undone."
      maxWidth="sm"
    >
      <div className="space-y-5">
        <div className="rounded-lg border border-[#334155] bg-[#0B1120] p-4">
          <p className="text-sm text-[#94A3B8]">
            Are you sure you want to delete this attachment?
          </p>

          <p className="mt-2 break-words text-sm font-medium text-[#F8FAFC]">
            {attachment.file_name}
          </p>
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#334155] pt-5 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={deleteAttachment.isPending}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="danger"
            onClick={handleDelete}
            disabled={deleteAttachment.isPending}
          >
            {deleteAttachment.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16} />
                Delete Attachment
              </>
            )}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
