import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";

import {
  createCommentController,
  getTaskCommentsController,
  updateTaskCommentController,
  deleteTaskCommentController,
} from "../controllers/task-comment.controller.js";

const router = Router();

// 1. Create comment
router.post(
  "/comment-create",
  authenticate,
  createCommentController
);

// 2. Get all comments of a task
router.get(
  "/task/:taskId/organization/:organizationId/get-all-comments",
  authenticate,
  getTaskCommentsController
);

// 3. Update comment
router.patch(
  "/:commentId/task/:taskId/update-comment",
  authenticate,
  updateTaskCommentController
);

// 4. Delete comment
router.delete(
  "/:commentId/task/:taskId/delete-comment",
  authenticate,
  deleteTaskCommentController
);

export default router;
