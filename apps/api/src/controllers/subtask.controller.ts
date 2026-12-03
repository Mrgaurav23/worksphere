import type { Response } from "express";
import { z } from "zod";
import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  createTaskSubtask,
  getTaskSubtasks,
  updateTaskSubtask,
  toggleTaskSubtaskCompletion,
  deleteTaskSubtask,
} from "../services/subtask.service.js";

const uuidSchema = z.string().uuid();

const createSubtaskSchema = z.object({
  taskId: uuidSchema,
  projectId: uuidSchema,
  organizationId: uuidSchema,
  title: z.string().trim().min(2).max(200),
});

const updateSubtaskSchema = z.object({
  projectId: uuidSchema,
  organizationId: uuidSchema,
  title: z.string().trim().min(2).max(200),
});

const accessSchema = z.object({
  projectId: uuidSchema,
  organizationId: uuidSchema,
});

function getUserId(req: AuthRequest): string {
  if (!req.user?.id) {
    throw new Error("UNAUTHORIZED");
  }

  return req.user.id;
}

// Create subtask
export async function createSubtaskController(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const parsed = createSubtaskSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid subtask data",
        errors: parsed.error.flatten(),
      });
      return;
    }

    const subtask = await createTaskSubtask({
      ...parsed.data,
      userId: getUserId(req),
    });

    res.status(201).json({
      success: true,
      message: "Subtask created successfully",
      data: subtask,
    });
  } catch (error) {
    handleSubtaskError(res, error);
  }
}

// Get all subtasks of a task
export async function getSubtasksController(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const params = z.object({
      taskId: uuidSchema,
    }).safeParse(req.params);

    const query = accessSchema.safeParse(req.query);

    if (!params.success || !query.success) {
      res.status(400).json({
        success: false,
        message: "Invalid task or organization details",
      });
      return;
    }

    const subtasks = await getTaskSubtasks(
      params.data.taskId,
      query.data.projectId,
      query.data.organizationId,
      getUserId(req)
    );

    res.status(200).json({
      success: true,
      count: subtasks.length,
      data: subtasks,
    });
  } catch (error) {
    handleSubtaskError(res, error);
  }
}

// Update subtask title
export async function updateSubtaskController(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const params = z.object({
      subtaskId: uuidSchema,
      taskId: uuidSchema,
    }).safeParse(req.params);

    const body = updateSubtaskSchema.safeParse(req.body);

    if (!params.success || !body.success) {
      res.status(400).json({
        success: false,
        message: "Invalid subtask update data",
      });
      return;
    }

    const subtask = await updateTaskSubtask({
      ...params.data,
      ...body.data,
      userId: getUserId(req),
    });

    res.status(200).json({
      success: true,
      message: "Subtask updated successfully",
      data: subtask,
    });
  } catch (error) {
    handleSubtaskError(res, error);
  }
}

// Toggle completion status
export async function toggleSubtaskCompletionController(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const params = z.object({
      subtaskId: uuidSchema,
      taskId: uuidSchema,
    }).safeParse(req.params);

    const query = accessSchema.safeParse(req.query);

    if (!params.success || !query.success) {
      res.status(400).json({
        success: false,
        message: "Invalid subtask details",
      });
      return;
    }

    const subtask = await toggleTaskSubtaskCompletion({
      ...params.data,
      ...query.data,
      userId: getUserId(req),
    });

    res.status(200).json({
      success: true,
      message: "Subtask completion status updated",
      data: subtask,
    });
  } catch (error) {
    handleSubtaskError(res, error);
  }
}

// Delete subtask
export async function deleteSubtaskController(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const params = z.object({
      subtaskId: uuidSchema,
      taskId: uuidSchema,
    }).safeParse(req.params);

    const query = accessSchema.safeParse(req.query);

    if (!params.success || !query.success) {
      res.status(400).json({
        success: false,
        message: "Invalid subtask details",
      });
      return;
    }

    await deleteTaskSubtask({
      ...params.data,
      ...query.data,
      userId: getUserId(req),
    });

    res.status(200).json({
      success: true,
      message: "Subtask deleted successfully",
    });
  } catch (error) {
    handleSubtaskError(res, error);
  }
}

// Centralized error handling
function handleSubtaskError(res: Response, error: unknown): void {
  const message =
    error instanceof Error ? error.message : "INTERNAL_SERVER_ERROR";

  const statusMap: Record<string, number> = {
    UNAUTHORIZED: 401,
    ACTIVE_MEMBERSHIP_REQUIRED: 403,
    PROJECT_NOT_FOUND: 404,
    TASK_NOT_FOUND: 404,
    SUBTASK_NOT_FOUND: 404,
    INVALID_SUBTASK_TITLE: 400,
  };

  const status = statusMap[message] ?? 500;

  res.status(status).json({
    success: false,
    message:
      status === 500 ? "Internal server error" : message,
  });
}
