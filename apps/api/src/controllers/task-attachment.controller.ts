import type { Response } from "express";

import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  uploadTaskAttachment,
  getTaskAttachments,
  getTaskAttachmentById,
  removeTaskAttachment,
} from "../services/task-attachment.service.js";

function getUserId(req: AuthRequest): string {
  if (!req.user?.id) {
    throw new Error("UNAUTHORIZED");
  }

  return req.user.id;
}

function handleAttachmentError(error: unknown, res: Response) {
  const message =
    error instanceof Error ? error.message : "INTERNAL_SERVER_ERROR";

  const errorMap: Record<string, { status: number; message: string }> = {
    UNAUTHORIZED: { status: 401, message: "Authentication required" },
    ACTIVE_MEMBERSHIP_REQUIRED: {
      status: 403,
      message: "Active organization membership required",
    },
    PROJECT_NOT_FOUND: { status: 404, message: "Project not found" },
    TASK_NOT_FOUND: { status: 404, message: "Task not found" },
    ATTACHMENT_NOT_FOUND: { status: 404, message: "Attachment not found" },
    ATTACHMENT_DELETE_FORBIDDEN: {
      status: 403,
      message: "You are not allowed to delete this attachment",
    },
    FILE_REQUIRED: { status: 400, message: "Attachment file is required" },
    INVALID_FILE_SIZE: { status: 400, message: "Invalid file size" },
  };

  const mappedError = errorMap[message];

  if (mappedError) {
    return res.status(mappedError.status).json({
      success: false,
      message: mappedError.message,
    });
  }

  console.error("Task attachment error:", error);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}

export async function uploadTaskAttachmentController(
  req: AuthRequest,
  res: Response
) {
  try {
    const userId = getUserId(req);

    const { taskId, projectId, organizationId } = req.body;

    if (!taskId || !projectId || !organizationId || !req.file) {
      return res.status(400).json({
        success: false,
        message: "taskId, projectId, organizationId and attachment are required",
      });
    }

    const attachment = await uploadTaskAttachment({
      taskId,
      projectId,
      organizationId,
      userId,
      file: req.file,
    });

    return res.status(201).json({
      success: true,
      message: "Attachment uploaded successfully",
      data: attachment,
    });
  } catch (error) {
    return handleAttachmentError(error, res);
  }
}

export async function getTaskAttachmentsController(
  req: AuthRequest,
  res: Response
) {
  try {
    const userId = getUserId(req);

    const { taskId } = req.params;
    const { projectId, organizationId } = req.query;

    if (
      typeof taskId !== "string" ||
      typeof projectId !== "string" ||
      typeof organizationId !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid taskId, projectId and organizationId are required",
      });
    }

    const attachments = await getTaskAttachments(
      taskId,
      projectId,
      organizationId,
      userId
    );

    return res.status(200).json({
      success: true,
      data: attachments,
    });
  } catch (error) {
    return handleAttachmentError(error, res);
  }
}

export async function getTaskAttachmentByIdController(
  req: AuthRequest,
  res: Response
) {
  try {
    const userId = getUserId(req);

    const { attachmentId, taskId } = req.params;
    const { projectId, organizationId } = req.query;

    if (
      typeof attachmentId !== "string" ||
      typeof taskId !== "string" ||
      typeof projectId !== "string" ||
      typeof organizationId !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid attachment, task, project and organization IDs are required",
      });
    }

    const attachment = await getTaskAttachmentById(
      attachmentId,
      taskId,
      projectId,
      organizationId,
      userId
    );

    return res.status(200).json({
      success: true,
      data: attachment,
    });
  } catch (error) {
    return handleAttachmentError(error, res);
  }
}

export async function deleteTaskAttachmentController(
  req: AuthRequest,
  res: Response
) {
  try {
    const userId = getUserId(req);

    const { attachmentId, taskId } = req.params;
    const { projectId, organizationId } = req.query;

    if (
      typeof attachmentId !== "string" ||
      typeof taskId !== "string" ||
      typeof projectId !== "string" ||
      typeof organizationId !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid attachment, task, project and organization IDs are required",
      });
    }

    const result = await removeTaskAttachment(
      attachmentId,
      taskId,
      projectId,
      organizationId,
      userId
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleAttachmentError(error, res);
  }
}
