import { Router } from "express";
import multer from "multer";
import type { Request, Response, NextFunction } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { uploadAttachment } from "../middleware/upload.middleware.js";

import {
  uploadTaskAttachmentController,
  getTaskAttachmentsController,
  getTaskAttachmentByIdController,
  deleteTaskAttachmentController,
} from "../controllers/task-attachment.controller.js";

const router = Router();


function handleUploadError(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
) {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "File size cannot exceed 10 MB",
      });
    }

    if (error.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({
        success: false,
        message: "Only one attachment is allowed",
      });
    }

    return res.status(400).json({
      success: false,
      message: "Invalid file upload",
    });
  }

  if (
    error instanceof Error &&
    error.message === "UNSUPPORTED_FILE_TYPE"
  ) {
    return res.status(400).json({
      success: false,
      message: "Unsupported file type",
    });
  }

  next(error);
}

// Upload attachment
router.post(
  "/attachment-upload",
  authenticate,
  uploadAttachment,
  uploadTaskAttachmentController,
  handleUploadError
);

// Get all attachments of a task
router.get(
  "/task/:taskId/get-all-attachments",
  authenticate,
  getTaskAttachmentsController
);

// Get a specific attachment
router.get(
  "/:attachmentId/task/:taskId/get-attachment",
  authenticate,
  getTaskAttachmentByIdController
);

// Delete attachment
router.delete(
  "/:attachmentId/task/:taskId/delete-attachment",
  authenticate,
  deleteTaskAttachmentController
);

export default router;
