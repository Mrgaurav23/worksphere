import { z } from "zod";

// Create team schema
export const createTeamSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Team name must be at least 2 characters")
    .max(100, "Team name cannot exceed 100 characters"),

  description: z
    .string()
    .trim()
    .max(1000, "Description cannot exceed 1000 characters")
    .optional()
    .or(z.literal("")),
});

// Update team schema
export const updateTeamSchema = createTeamSchema;

// Form types
export type CreateTeamFormValues = z.infer<
  typeof createTeamSchema
>;

export type UpdateTeamFormValues = z.infer<
  typeof updateTeamSchema
>;
