
import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";

import {
  sendOrganizationInvitationController,
  getOrganizationInvitationsController,
  acceptOrganizationInvitationController,
  rejectOrganizationInvitationController,
  cancelOrganizationInvitationController,
  resendOrganizationInvitationController,
} from "../controllers/organization-invitation.controller.js";

const router = Router();

// Accept invitation
router.post(
  "/invitations/accept",
  authenticate,
  acceptOrganizationInvitationController
);

// Reject invitation
router.post(
  "/invitations/reject",
  authenticate,
  rejectOrganizationInvitationController
);

// Send invitation
router.post(
  "/:organizationId/invitations",
  authenticate,
  sendOrganizationInvitationController
);

// Get organization invitations
router.get(
  "/:organizationId/invitations",
  authenticate,
  getOrganizationInvitationsController
);

// Cancel invitation
router.delete(
  "/:organizationId/invitations/:invitationId",
  authenticate,
  cancelOrganizationInvitationController
);

// Resend invitation
router.post(
  "/:organizationId/invitations/:invitationId/resend",
  authenticate,
  resendOrganizationInvitationController
);

export default router;
