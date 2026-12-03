import type { Response } from "express";
import { z } from "zod";

import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  createProjectMilestone,
  getProjectMilestones,
  getMilestoneDetails,
  updateProjectMilestone,
  deleteProjectMilestone,
} from "../services/milestone.service.js";

// Reusable UUID validation
const uuidSchema = z.string().uuid();

// Reusable error response handler
function handleControllerError(error: unknown, res: Response) {
  const message =
    error instanceof Error ? error.message : "Internal server error";

  if (
    message.includes("not found") ||
    message.includes("Not found")
  ) {
    return res.status(404).json({
      success: false,
      message,
    });
  }

  if (
    message.includes("permission") ||
    message.includes("active member")
  ) {
    return res.status(403).json({
      success: false,
      message,
    });
  }

  if (message.includes("already exists")) {
    return res.status(409).json({
      success: false,
      message,
    });
  }

  return res.status(400).json({
    success: false,
    message,
  });
}

// 1. Create milestone
export async function createMilestoneController(
  req: AuthRequest,
  res: Response
) {
  try {
    const schema = z.object({
      projectId: uuidSchema,
      organizationId: uuidSchema,
      name: z.string().trim().min(2).max(150),
      description: z.string().max(5000).nullable().optional(),
      dueDate: z.iso.date().nullable().optional(),
    });

    const validation = schema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    const milestone = await createProjectMilestone({
      ...validation.data,
      userId: req.user!.id,
    });

    return res.status(201).json({
      success: true,
      message: "Milestone created successfully",
      data: milestone,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

// 2. Get all project milestones
export async function getMilestonesController(
  req: AuthRequest,
  res: Response
) {
  try {
    const schema = z.object({
      projectId: uuidSchema,
      organizationId: uuidSchema,
    });

    const validation = schema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    const milestones = await getProjectMilestones(
      validation.data.projectId,
      validation.data.organizationId,
      req.user!.id
    );

    return res.status(200).json({
      success: true,
      count: milestones.length,
      data: milestones,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

// 3. Get milestone details
export async function getMilestoneDetailsController(
  req: AuthRequest,
  res: Response
) {
  try {
    const schema = z.object({
      milestoneId: uuidSchema,
      projectId: uuidSchema,
      organizationId: uuidSchema,
    });

    const validation = schema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    const milestone = await getMilestoneDetails(
      validation.data.milestoneId,
      validation.data.projectId,
      validation.data.organizationId,
      req.user!.id
    );

    return res.status(200).json({
      success: true,
      data: milestone,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

// 4. Update milestone
export async function updateMilestoneController(
  req: AuthRequest,
  res: Response
) {
  try {
    const paramsSchema = z.object({
      milestoneId: uuidSchema,
    });

    const bodySchema = z.object({
      projectId: uuidSchema,
      organizationId: uuidSchema,
      name: z.string().trim().min(2).max(150).optional(),
      description: z.string().max(5000).nullable().optional(),
      status: z.enum([
        "NOT_STARTED",
        "IN_PROGRESS",
        "COMPLETED",
        "BLOCKED",
      ]).optional(),
      dueDate: z.iso.date().nullable().optional(),
    }).refine(
      (data) =>
        data.name !== undefined ||
        data.description !== undefined ||
        data.status !== undefined ||
        data.dueDate !== undefined,
      { message: "At least one field is required to update" }
    );

    const paramsValidation = paramsSchema.safeParse(req.params);
    const bodyValidation = bodySchema.safeParse(req.body);

    if (!paramsValidation.success || !bodyValidation.success) {
      return res.status(400).json({
        success: false,
        errors: {
          params: paramsValidation.success
            ? undefined
            : paramsValidation.error.flatten(),
          body: bodyValidation.success
            ? undefined
            : bodyValidation.error.flatten(),
        },
      });
    }

    const milestone = await updateProjectMilestone({
      milestoneId: paramsValidation.data.milestoneId,
      ...bodyValidation.data,
      userId: req.user!.id,
    });

    return res.status(200).json({
      success: true,
      message: "Milestone updated successfully",
      data: milestone,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

// 5. Delete milestone
export async function deleteMilestoneController(
  req: AuthRequest,
  res: Response
) {
  try {
    const paramsSchema = z.object({
      milestoneId: uuidSchema,
    });

    const querySchema = z.object({
      projectId: uuidSchema,
      organizationId: uuidSchema,
    });

    const paramsValidation = paramsSchema.safeParse(req.params);
    const queryValidation = querySchema.safeParse(req.query);

    if (!paramsValidation.success || !queryValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Valid milestoneId, projectId and organizationId are required",
      });
    }

    await deleteProjectMilestone(
      paramsValidation.data.milestoneId,
      queryValidation.data.projectId,
      queryValidation.data.organizationId,
      req.user!.id
    );

    return res.status(200).json({
      success: true,
      message: "Milestone deleted successfully",
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}
