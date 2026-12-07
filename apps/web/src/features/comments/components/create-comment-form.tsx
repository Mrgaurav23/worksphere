"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Button from "@/components/ui/button";
import {
  createCommentSchema,
  type CreateCommentFormValues,
} from "@/features/comments/schemas/comment.schema";
import { useCreateComment } from "@/features/comments/hooks/use-comments";

interface CreateCommentFormProps {
  taskId: string;
  projectId: string;
  organizationId: string;
}

export default function CreateCommentForm({
  taskId,
  projectId,
  organizationId,
}: CreateCommentFormProps) {
  const createComment = useCreateComment();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateCommentFormValues>({
    resolver: zodResolver(createCommentSchema),
    defaultValues: {
      content: "",
    },
  });

  const onSubmit = (values: CreateCommentFormValues) => {
    createComment.mutate(
      {
        taskId,
        projectId,
        organizationId,
        content: values.content,
      },
      {
        onSuccess: () => reset(),
      }
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <div>
        <textarea
          {...register("content")}
          placeholder="Write a comment..."
          rows={3}
          disabled={createComment.isPending}
          className="w-full rounded-lg border border-[#334155] bg-[#0F172A] px-4 py-3 text-sm text-[#F8FAFC] outline-none transition placeholder:text-[#64748B] focus:border-[#0D8BFF]"
        />

        {errors.content && (
          <p className="mt-1 text-xs text-[#EF4444]">
            {errors.content.message}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={createComment.isPending}>
          {createComment.isPending ? "Posting..." : "Post Comment"}
        </Button>
      </div>
    </form>
  );
}
