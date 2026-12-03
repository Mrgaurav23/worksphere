import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";

import {
  createTaskController,
  getTasksController,
  getTaskDetailsController,
  updateTaskController,
  deleteTaskController,
} from "../controllers/task.controller.js";

const router = Router();

router.post("/task-create", authenticate, createTaskController);

router.get(
  "/project/:projectId/organization/:organizationId/get-all-tasks",
  authenticate,
  getTasksController
);

router.get(
  "/:taskId/project/:projectId/organization/:organizationId/get-task",
  authenticate,
  getTaskDetailsController
);

router.patch(
  "/:taskId/update-task",
  authenticate,
  updateTaskController
);

// {{server}}tasks/TASK_ID/delete-task?projectId=PROJECT_ID&organizationId=ORGANIZATION_ID
router.delete(
  "/:taskId/delete-task",
  authenticate,
  deleteTaskController
);
export default router;