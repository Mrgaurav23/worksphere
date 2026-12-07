
import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";

import {
  createTeamController,
  getTeamsController,
  addTeamMemberController,
  getTeamMembersController,
  removeTeamMemberController,
  updateTeamController,
  deleteTeamController,
} from "../controllers/team.controller.js";

const router = Router();

// Create team
router.post(
  "/create-team",
  authenticate,
  createTeamController
);

// Get organization teams
router.get(
  "/organization/:organizationId",
  authenticate,
  getTeamsController
);

// Add member to team
router.post(
  "/:teamId/members",
  authenticate,
  addTeamMemberController
);

// Get team members
router.get(
  "/:teamId/organization/:organizationId/members",
  authenticate,
  getTeamMembersController
);

// Remove member from team
router.delete(
  "/:teamId/members",
  authenticate,
  removeTeamMemberController
);

// Update team
router.patch(
  "/:teamId",
  authenticate,
  updateTeamController
);

// Delete team
router.delete(
  "/:teamId",
  authenticate,
  deleteTeamController
);

export default router;
