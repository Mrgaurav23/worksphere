import { z } from "zod";

export const createCommentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Comment cannot be empty")
    .max(5000, "Comment cannot exceed 5000 characters"),
});

export const updateCommentSchema = createCommentSchema;

export type CreateCommentFormValues = z.infer<
  typeof createCommentSchema
>;

export type UpdateCommentFormValues = z.infer<
  typeof updateCommentSchema
>;
