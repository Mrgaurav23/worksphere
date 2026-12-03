import type { Request, Response } from "express";
import { z } from "zod";

import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  createComment,
  getTaskComments,
  editTaskComment,
  removeTaskComment,
} from "../services/task-comment.service.js";

// Reusable UUID validation
const uuidSchema = z.string().uuid();

// Reusable helper to get authenticated user ID
function getUserId(req: AuthRequest): string {
  if (!req.user?.id) {
    throw new Error("UNAUTHORIZED");
  }

  return req.user.id;
}

// Reusable helper to validate UUID parameters
function validateUuid(value: string) {
  return uuidSchema.safeParse(value);
}

// Reusable helper for error responses
function handleCommentError(error: unknown, res: Response) {
  const message =
    error instanceof Error ? error.message : "INTERNAL_SERVER_ERROR";

  const errorResponses: Record<
    string,
    { status: number; message: string }
  > = {
    UNAUTHORIZED: {
      status: 401,
      message: "Authentication required",
    },
    ACTIVE_MEMBERSHIP_REQUIRED: {
      status: 403,
      message: "Active organization membership required",
    },
    PROJECT_NOT_FOUND: {
      status: 404,
      message: "Project not found",
    },
    TASK_NOT_FOUND: {
      status: 404,
      message: "Task not found",
    },
    COMMENT_NOT_FOUND: {
      status: 404,
      message: "Comment not found",
    },
    COMMENT_FORBIDDEN: {
      status: 403,
      message: "You are not allowed to modify this comment",
    },
    INVALID_COMMENT_CONTENT: {
      status: 400,
      message: "Comment must contain 1 to 5000 characters",
    },
  };

  const response = errorResponses[message];

  if (response) {
    return res.status(response.status).json({
      success: false,
      message: response.message,
    });
  }

  console.error("Task comment controller error:", error);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}

// 1. Create a task comment
export async function createCommentController(
  req: AuthRequest,
  res: Response
) {
  try {
    const schema = z.object({
      taskId: uuidSchema,
      projectId: uuidSchema,
      organizationId: uuidSchema,
      content: z.string().trim().min(1).max(5000),
    });

    const validation = schema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment data",
        errors: validation.error.flatten(),
      });
    }

    const userId = getUserId(req);

    const comment = await createComment({
      ...validation.data,
      userId,
    });

    return res.status(201).json({
      success: true,
      message: "Comment created successfully",
      data: comment,
    });
  } catch (error) {
    return handleCommentError(error, res);
  }
}

// 2. Get all comments of a task
export async function getTaskCommentsController(
  req: AuthRequest,
  res: Response
) {
  try {
    const schema = z.object({
      taskId: uuidSchema,
      projectId: uuidSchema,
      organizationId: uuidSchema,
    });

    const validation = schema.safeParse({
      taskId: req.params.taskId,
      projectId: req.query.projectId,
      organizationId: req.params.organizationId,
    });

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid task or organization ID",
        errors: validation.error.flatten(),
      });
    }

    const userId = getUserId(req);

    const comments = await getTaskComments({
      ...validation.data,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Comments fetched successfully",
      data: comments,
    });
  } catch (error) {
    return handleCommentError(error, res);
  }
}

// 3. Update a task comment
export async function updateTaskCommentController(
  req: AuthRequest,
  res: Response
) {
  try {
    const paramsSchema = z.object({
      commentId: uuidSchema,
      taskId: uuidSchema,
    });

    const bodySchema = z.object({
      projectId: uuidSchema,
      organizationId: uuidSchema,
      content: z.string().trim().min(1).max(5000),
    });

    const paramsValidation = paramsSchema.safeParse({
      commentId: req.params.commentId,
      taskId: req.params.taskId,
    });

    if (!paramsValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment or task ID",
        errors: paramsValidation.error.flatten(),
      });
    }

    const bodyValidation = bodySchema.safeParse(req.body);

    if (!bodyValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment update data",
        errors: bodyValidation.error.flatten(),
      });
    }

    const userId = getUserId(req);

    const comment = await editTaskComment({
      ...paramsValidation.data,
      ...bodyValidation.data,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      data: comment,
    });
  } catch (error) {
    return handleCommentError(error, res);
  }
}

// 4. Delete a task comment
export async function deleteTaskCommentController(
  req: AuthRequest,
  res: Response
) {
  try {
    const paramsSchema = z.object({
      commentId: uuidSchema,
      taskId: uuidSchema,
    });

    const querySchema = z.object({
      projectId: uuidSchema,
      organizationId: uuidSchema,
    });

    const paramsValidation = paramsSchema.safeParse({
      commentId: req.params.commentId,
      taskId: req.params.taskId,
    });

    if (!paramsValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment or task ID",
        errors: paramsValidation.error.flatten(),
      });
    }

    const queryValidation = querySchema.safeParse(req.query);

    if (!queryValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid project or organization ID",
        errors: queryValidation.error.flatten(),
      });
    }

    const userId = getUserId(req);

    const result = await removeTaskComment({
      ...paramsValidation.data,
      ...queryValidation.data,
      userId,
    });

    return res.status(200).json({
      success: true,
      successMessage: result.message,
    });
  } catch (error) {
    return handleCommentError(error, res);
  }
}
