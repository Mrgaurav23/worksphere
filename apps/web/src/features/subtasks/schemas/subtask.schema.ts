import { z } from "zod";

export const createSubtaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Subtask title must be at least 2 characters")
    .max(200, "Subtask title cannot exceed 200 characters"),
});

export const updateSubtaskSchema = createSubtaskSchema;

export type CreateSubtaskFormValues = z.infer<
  typeof createSubtaskSchema
>;

export type UpdateSubtaskFormValues = z.infer<
  typeof updateSubtaskSchema
>;