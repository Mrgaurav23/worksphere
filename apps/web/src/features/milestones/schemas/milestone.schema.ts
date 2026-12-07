import { z } from "zod";

const milestoneStatusSchema = z.enum([
  "NOT_STARTED",
  "IN_PROGRESS",
  "COMPLETED",
  "BLOCKED",
]);

export const createMilestoneSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Milestone name must contain at least 2 characters.")
    .max(150, "Milestone name cannot exceed 150 characters."),

  description: z
    .string()
    .max(5000, "Description cannot exceed 5000 characters.")
    .optional(),

  dueDate: z
    .string()
    .optional(),
}).superRefine((data, ctx) => {
  if (data.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate)) {
    ctx.addIssue({
      code: "custom",
      path: ["dueDate"],
      message: "Please enter a valid due date.",
    });
  }
});

export type CreateMilestoneFormValues = z.infer<
  typeof createMilestoneSchema
>;

export const updateMilestoneSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Milestone name must contain at least 2 characters.")
    .max(150, "Milestone name cannot exceed 150 characters."),

  description: z
    .string()
    .max(5000, "Description cannot exceed 5000 characters."),

  status: milestoneStatusSchema,

  dueDate: z
    .string()
    .optional(),
}).superRefine((data, ctx) => {
  if (data.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate)) {
    ctx.addIssue({
      code: "custom",
      path: ["dueDate"],
      message: "Please enter a valid due date.",
    });
  }
});

export type UpdateMilestoneFormValues = z.infer<
  typeof updateMilestoneSchema
>;
