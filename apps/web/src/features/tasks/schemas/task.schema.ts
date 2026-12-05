
import { z } from "zod";

export const createTaskSchema = z
  .object({
    projectId: z
      .string()
      .min(1, "Please select a project"),

    title: z
      .string()
      .trim()
      .min(2, "Task title must contain at least 2 characters")
      .max(200, "Task title cannot exceed 200 characters"),

    description: z
      .string()
      .max(5000, "Description cannot exceed 5000 characters")
      .optional(),

    priority: z.enum([
      "LOW",
      "MEDIUM",
      "HIGH",
      "URGENT",
    ]),

    milestoneId: z.string().optional(),

    assignedTo: z.string().optional(),

    startDate: z.string().optional(),

    dueDate: z.string().optional(),
  })
  .refine(
    (data) =>
      !data.startDate ||
      !data.dueDate ||
      data.dueDate >= data.startDate,
    {
      message: "Due date cannot be earlier than start date",
      path: ["dueDate"],
    }
  );

export type CreateTaskFormValues = z.infer<
  typeof createTaskSchema
>;


export const updateTaskSchema = createTaskSchema.extend({
  status: z.enum([
    "TODO",
    "IN_PROGRESS",
    "IN_REVIEW",
    "COMPLETED",
    "CANCELLED",
  ]),
});

export type UpdateTaskFormValues = z.infer<
  typeof updateTaskSchema
>;
