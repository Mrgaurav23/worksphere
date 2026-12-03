import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";

import {
  createSubtaskController,
  getSubtasksController,
  updateSubtaskController,
  toggleSubtaskCompletionController,
  deleteSubtaskController,
} from "../controllers/subtask.controller.js";

const router = Router();

// Create subtask
router.post(
  "/subtask-create",
  authenticate,
  createSubtaskController
);

// Get all subtasks of a task
//{{server}}subtasks/task/TASK_ID/get-all-subtasks?projectId=PROJECT_ID&organizationId=ORGANIZATION_ID
router.get(
  "/task/:taskId/get-all-subtasks",
  authenticate,
  getSubtasksController
);

// Update subtask title
router.patch(
  "/:subtaskId/task/:taskId/update-subtask",
  authenticate,
  updateSubtaskController
);

// Toggle completion status
router.patch(
  "/:subtaskId/task/:taskId/toggle-completion",
  authenticate,
  toggleSubtaskCompletionController
);

// Delete subtask
router.delete(
  "/:subtaskId/task/:taskId/delete-subtask",
  authenticate,
  deleteSubtaskController
);

export default router;
