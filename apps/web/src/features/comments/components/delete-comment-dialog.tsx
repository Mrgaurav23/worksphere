"use client";

import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";

import Dialog from "@/components/layout/dialog";
import Button from "@/components/ui/button";

import { useDeleteComment } from "@/features/comments/hooks/use-comments";

import type { TaskComment } from "@/services/comments/comment.service";

import { getApiErrorMessage } from "@/lib/api-error";

interface DeleteCommentDialogProps {
  open: boolean;
  onClose: () => void;
  comment: TaskComment;
  taskId: string;
  projectId: string;
  organizationId: string;
}

export default function DeleteCommentDialog({
  open,
  onClose,
  comment,
  taskId,
  projectId,
  organizationId,
}: DeleteCommentDialogProps) {
  const deleteComment = useDeleteComment();

  const handleDelete = async () => {
    try {
      const response = await deleteComment.mutateAsync({
        commentId: comment.id,
        taskId,
        projectId,
        organizationId,
      });

      toast.success(
        response.successMessage || "Comment deleted successfully"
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
      title="Delete Comment"
      description="This action cannot be undone."
      maxWidth="sm"
    >
      <div className="space-y-5">
        <div className="rounded-lg border border-[#334155] bg-[#0B1120] p-4">
          <p className="text-sm text-[#94A3B8]">
            Are you sure you want to delete this comment?
          </p>

          <p className="mt-2 break-words text-sm text-[#F8FAFC]">
            {comment.content}
          </p>
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#334155] pt-5 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={deleteComment.isPending}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="danger"
            onClick={handleDelete}
            disabled={deleteComment.isPending}
          >
            {deleteComment.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16} />
                Delete Comment
              </>
            )}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
