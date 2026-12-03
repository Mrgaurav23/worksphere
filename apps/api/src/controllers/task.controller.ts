import type { Response } from "express";
import { z } from "zod";

import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  createProjectTask,
  getProjectTasks,
  getTaskDetails,
  updateProjectTask,
  deleteProjectTask,
} from "../services/task.service.js";

const uuidSchema = z.string().uuid();

function handleControllerError(error: unknown, res: Response) {
  const message =
    error instanceof Error ? error.message : "Internal server error";

  if (message.toLowerCase().includes("not found")) {
    return res.status(404).json({
      success: false,
      message,
    });
  }

  if (
    message.toLowerCase().includes("permission") ||
    message.toLowerCase().includes("active member")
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

// 1. Create task
export async function createTaskController(
  req: AuthRequest,
  res: Response
) {
  try {
    const schema = z.object({
      projectId: uuidSchema,
      organizationId: uuidSchema,
      milestoneId: uuidSchema.nullable().optional(),
      title: z.string().trim().min(2).max(200),
      description: z.string().max(5000).nullable().optional(),
      priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
      assignedTo: uuidSchema.nullable().optional(),
      startDate: z.iso.date().nullable().optional(),
      dueDate: z.iso.date().nullable().optional(),
    });

    const validation = schema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    const task = await createProjectTask({
      ...validation.data,
      userId: req.user!.id,
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

// 2. Get all project tasks
export async function getTasksController(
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

    const tasks = await getProjectTasks(
      validation.data.projectId,
      validation.data.organizationId,
      req.user!.id
    );

    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

// 3. Get task details
export async function getTaskDetailsController(
  req: AuthRequest,
  res: Response
) {
  try {
    const schema = z.object({
      taskId: uuidSchema,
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

    const task = await getTaskDetails(
      validation.data.taskId,
      validation.data.projectId,
      validation.data.organizationId,
      req.user!.id
    );

    return res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

// 4. Update task
export async function updateTaskController(
  req: AuthRequest,
  res: Response
) {
  try {
    const paramsSchema = z.object({
      taskId: uuidSchema,
    });

    const bodySchema = z.object({
      projectId: uuidSchema,
      organizationId: uuidSchema,
      title: z.string().trim().min(2).max(200).optional(),
      description: z.string().max(5000).nullable().optional(),
      status: z.enum([
        "TODO",
        "IN_PROGRESS",
        "IN_REVIEW",
        "COMPLETED",
        "CANCELLED",
      ]).optional(),
      priority: z.enum([
        "LOW",
        "MEDIUM",
        "HIGH",
        "URGENT",
      ]).optional(),
      milestoneId: uuidSchema.nullable().optional(),
      assignedTo: uuidSchema.nullable().optional(),
      startDate: z.iso.date().nullable().optional(),
      dueDate: z.iso.date().nullable().optional(),
    }).refine(
      (data) =>
        data.title !== undefined ||
        data.description !== undefined ||
        data.status !== undefined ||
        data.priority !== undefined ||
        data.milestoneId !== undefined ||
        data.assignedTo !== undefined ||
        data.startDate !== undefined ||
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

    const task = await updateProjectTask({
      taskId: paramsValidation.data.taskId,
      ...bodyValidation.data,
      userId: req.user!.id,
    });

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

// 5. Delete task
export async function deleteTaskController(
  req: AuthRequest,
  res: Response
) {
  try {
    const paramsSchema = z.object({
      taskId: uuidSchema,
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
        message: "Valid taskId, projectId and organizationId are required",
      });
    }

    await deleteProjectTask(
      paramsValidation.data.taskId,
      queryValidation.data.projectId,
      queryValidation.data.organizationId,
      req.user!.id
    );

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}
