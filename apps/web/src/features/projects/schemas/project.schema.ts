import type { ProjectStatus } from "@/services/projects/project.service";
import { z } from "zod";

export const createProjectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Project name must contain at least 2 characters")
      .max(150, "Project name cannot exceed 150 characters"),

    description: z
      .string()
      .max(5000, "Description cannot exceed 5000 characters")
      .optional(),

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

export type CreateProjectFormValues = z.infer<
  typeof createProjectSchema
>;

// Edit project validation
export const updateProjectSchema = createProjectSchema.extend({
  status: z.enum([
    "PLANNING",
    "ACTIVE",
    "ON_HOLD",
    "COMPLETED",
    "CANCELLED",
  ] as const),
});

export type UpdateProjectFormValues = z.infer<
  typeof updateProjectSchema
>;