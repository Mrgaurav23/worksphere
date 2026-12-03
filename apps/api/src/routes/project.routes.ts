import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";

import {
  createProjectController,
  getProjectsController,
  getProjectDetailsController,
  updateProjectController,
  deleteProjectController,
} from "../controllers/project.controller.js";

const router = Router();

router.post("/project-create", authenticate, createProjectController);

router.get(
  "/organization/:organizationId/get-all-projects",
  authenticate,
  getProjectsController
);

router.get(
  "/:projectId/organization/:organizationId/get-project",
  authenticate,
  getProjectDetailsController
);

router.patch("/:projectId/update-project", authenticate, updateProjectController);

router.delete("/:projectId/delete-project", authenticate, deleteProjectController);
// DELETE {{server}}/api/v1/projects/PROJECT_ID/delete-project?organizationId=ORGANIZATION_ID

export default router;
