import type { Response } from "express";
import { z } from "zod";
import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  sendOrganizationInvitation,
  getOrganizationInvitations,
  acceptOrganizationInvitation,
  rejectOrganizationInvitation,
  cancelOrganizationInvitationService,
  resendOrganizationInvitationService,
} from "../services/organization-invitation.service.js";

const sendInvitationSchema = z.object({
  email: z.string().trim().email().max(255),
  role: z.enum([
    "ORG_ADMIN",
    "PROJECT_MANAGER",
    "TEAM_MEMBER",
    "AUDITOR",
  ]),
});

const invitationTokenSchema = z.object({
  token: z.string().min(32).max(512),
});

function getOrganizationId(req: AuthRequest): string | null {
  const organizationId = req.params.organizationId;

  return typeof organizationId === "string" && organizationId
    ? organizationId
    : null;
}

// Send invitation
export async function sendOrganizationInvitationController(
  req: AuthRequest,
  res: Response
) {
  const organizationId = getOrganizationId(req);
  const userId = req.user?.id;

  if (!organizationId) {
    return res.status(400).json({
      success: false,
      message: "Invalid organization ID",
    });
  }

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const validation = sendInvitationSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid invitation details",
      errors: validation.error.flatten(),
    });
  }

  try {
    const invitation = await sendOrganizationInvitation({
      organizationId,
      userId,
      email: validation.data.email,
      role: validation.data.role,
    });

    return res.status(201).json({
      success: true,
      message: "Invitation sent successfully",
      data: invitation,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "ORGANIZATION_ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "You are not an active member of this organization",
      });
    }

    if (message === "INSUFFICIENT_PERMISSIONS") {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to invite members",
      });
    }

    if (
      message === "PENDING_INVITATION_ALREADY_EXISTS" ||
      message === "USER_ALREADY_ORGANIZATION_MEMBER"
    ) {
      return res.status(409).json({
        success: false,
        message,
      });
    }

    if (message === "INVITATION_EMAIL_DELIVERY_FAILED") {
      return res.status(502).json({
        success: false,
        message: "Invitation created but email delivery failed",
      });
    }

    if (message === "EMAIL_CONFIGURATION_MISSING") {
      return res.status(503).json({
        success: false,
        message: "Email service is not configured",
      });
    }

    console.error("Send invitation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send invitation",
    });
  }
}

// Get organization invitations
export async function getOrganizationInvitationsController(
  req: AuthRequest,
  res: Response
) {
  const organizationId = getOrganizationId(req);
  const userId = req.user?.id;

  if (!organizationId) {
    return res.status(400).json({
      success: false,
      message: "Invalid organization ID",
    });
  }

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const invitations = await getOrganizationInvitations({
      organizationId,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Organization invitations fetched successfully",
      data: invitations,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "ORGANIZATION_ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Organization access denied",
      });
    }

    if (message === "INSUFFICIENT_PERMISSIONS") {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view invitations",
      });
    }

    console.error("Get invitations error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch invitations",
    });
  }
}

// Accept invitation
export async function acceptOrganizationInvitationController(
  req: AuthRequest,
  res: Response
) {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const validation = invitationTokenSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid invitation token",
    });
  }

  try {
    const result = await acceptOrganizationInvitation({
      token: validation.data.token,
      userId,
    });

    if ("expired" in result && result.expired) {
      return res.status(410).json({
        success: false,
        message: "Invitation has expired",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Invitation accepted successfully",
      data: result,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "INVITATION_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Invitation not found",
      });
    }

    if (message === "INVITATION_EMAIL_MISMATCH") {
      return res.status(403).json({
        success: false,
        message: "Your account email does not match the invitation",
      });
    }

    if (message === "INVITATION_NOT_PENDING") {
      return res.status(409).json({
        success: false,
        message: "Invitation is no longer pending",
      });
    }

    console.error("Accept invitation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to accept invitation",
    });
  }
}

// Reject invitation
export async function rejectOrganizationInvitationController(
  req: AuthRequest,
  res: Response
) {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const validation = invitationTokenSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid invitation token",
    });
  }

  try {
    const result = await rejectOrganizationInvitation({
      token: validation.data.token,
      userId,
    });

    if ("expired" in result && result.expired) {
      return res.status(410).json({
        success: false,
        message: "Invitation has expired",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Invitation rejected successfully",
      data: result,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "INVITATION_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Invitation not found",
      });
    }

    if (message === "INVITATION_EMAIL_MISMATCH") {
      return res.status(403).json({
        success: false,
        message: "Your account email does not match the invitation",
      });
    }

    if (message === "INVITATION_NOT_PENDING") {
      return res.status(409).json({
        success: false,
        message: "Invitation is no longer pending",
      });
    }

    console.error("Reject invitation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reject invitation",
    });
  }
}

// Cancel invitation
export async function cancelOrganizationInvitationController(
  req: AuthRequest,
  res: Response
) {
  const organizationId = getOrganizationId(req);
  const invitationId = req.params.invitationId;
  const userId = req.user?.id;

  if (!organizationId || typeof invitationId !== "string") {
    return res.status(400).json({
      success: false,
      message: "Invalid organization or invitation ID",
    });
  }

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const result = await cancelOrganizationInvitationService({
      organizationId,
      invitationId,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Invitation cancelled successfully",
      data: result,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "ORGANIZATION_ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Organization access denied",
      });
    }

    if (message === "INSUFFICIENT_PERMISSIONS") {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to cancel invitations",
      });
    }

    if (message === "INVITATION_NOT_FOUND_OR_NOT_PENDING") {
      return res.status(404).json({
        success: false,
        message: "Pending invitation not found",
      });
    }

    console.error("Cancel invitation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel invitation",
    });
  }
}

// Resend invitation
export async function resendOrganizationInvitationController(
  req: AuthRequest,
  res: Response
) {
  const organizationId = getOrganizationId(req);
  const invitationId = req.params.invitationId;
  const userId = req.user?.id;

  if (!organizationId || typeof invitationId !== "string") {
    return res.status(400).json({
      success: false,
      message: "Invalid organization or invitation ID",
    });
  }

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const result = await resendOrganizationInvitationService({
      organizationId,
      invitationId,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Invitation resent successfully",
      data: result,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "ORGANIZATION_ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Organization access denied",
      });
    }

    if (message === "INSUFFICIENT_PERMISSIONS") {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to resend invitations",
      });
    }

    if (message === "INVITATION_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Invitation not found",
      });
    }

    if (message === "INVITATION_CANNOT_BE_RESENT") {
      return res.status(409).json({
        success: false,
        message: "This invitation cannot be resent",
      });
    }

    if (message === "INVITATION_EMAIL_DELIVERY_FAILED") {
      return res.status(502).json({
        success: false,
        message: "Invitation updated but email delivery failed",
      });
    }

    console.error("Resend invitation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to resend invitation",
    });
  }
}
