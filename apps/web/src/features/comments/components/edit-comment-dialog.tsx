"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import Dialog from "@/components/layout/dialog";
import Button from "@/components/ui/button";

import { useUpdateComment } from "@/features/comments/hooks/use-comments";

import {
  updateCommentSchema,
  type UpdateCommentFormValues,
} from "@/features/comments/schemas/comment.schema";

import type { TaskComment } from "@/services/comments/comment.service";

import { getApiErrorMessage } from "@/lib/api-error";

interface EditCommentDialogProps {
  open: boolean;
  onClose: () => void;
  comment: TaskComment;
  taskId: string;
  projectId: string;
  organizationId: string;
}

export default function EditCommentDialog({
  open,
  onClose,
  comment,
  taskId,
  projectId,
  organizationId,
}: EditCommentDialogProps) {
  const updateComment = useUpdateComment();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateCommentFormValues>({
    resolver: zodResolver(updateCommentSchema),
    defaultValues: {
      content: comment.content,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        content: comment.content,
      });
    }
  }, [open, comment, reset]);

  const onSubmit = async (values: UpdateCommentFormValues) => {
    try {
      const response = await updateComment.mutateAsync({
        commentId: comment.id,
        taskId,
        payload: {
          projectId,
          organizationId,
          content: values.content,
        },
      });

      toast.success(
        response.message || "Comment updated successfully"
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
      title="Edit Comment"
      description="Update your comment."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label
            htmlFor="edit-comment-content"
            className="mb-2 block text-sm font-medium text-[#F8FAFC]"
          >
            Comment
          </label>

          <textarea
            id="edit-comment-content"
            rows={5}
            placeholder="Write your comment..."
            {...register("content")}
            disabled={updateComment.isPending}
            className="w-full rounded-lg border border-[#334155] bg-[#0F172A] px-4 py-3 text-sm text-[#F8FAFC] outline-none transition placeholder:text-[#64748B] focus:border-[#0D8BFF]"
          />

          {errors.content && (
            <p className="mt-1 text-xs text-[#EF4444]">
              {errors.content.message}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#334155] pt-5 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={updateComment.isPending}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={updateComment.isPending}
          >
            {updateComment.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Updating...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
