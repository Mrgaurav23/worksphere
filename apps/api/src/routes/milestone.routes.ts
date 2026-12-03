
import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";

import {
  createMilestoneController,
  getMilestonesController,
  getMilestoneDetailsController,
  updateMilestoneController,
  deleteMilestoneController,
} from "../controllers/milestone.controller.js";

const router = Router();

router.post("/milestone-create", authenticate, createMilestoneController);

router.get(
  "/project/:projectId/organization/:organizationId/get-all-milestones",
  authenticate,
  getMilestonesController
);

router.get(
  "/:milestoneId/project/:projectId/organization/:organizationId/get-milestone",
  authenticate,
  getMilestoneDetailsController
);

router.patch(
  "/:milestoneId/update-milestone",
  authenticate,
  updateMilestoneController
);

router.delete(
  "/:milestoneId/delete-milestone",
  authenticate,
  deleteMilestoneController
);

// DELETE {{server}}/api/v1/milestones/MILESTONE_ID/delete-milestone?projectId=PROJECT_ID&organizationId=ORGANIZATION_ID

export default router;
