import type { Response } from "express";
import { z } from "zod";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { 
    createOrganization,
    getUserOrganizations,
    getOrganizationMembers,
} from "../services/organization.service.js";

const createOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(150),
});

export async function createOrganizationController(
  req: AuthRequest,
  res: Response
) {
  const validation = createOrganizationSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid organization name",
    });
    return;
  }

  if (!req.user?.id) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    const organization = await createOrganization({
      name: validation.data.name,
      userId: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Organization created successfully",
      data: organization,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "ORGANIZATION_SLUG_ALREADY_EXISTS"
    ) {
      res.status(409).json({
        success: false,
        message: "Organization slug already exists",
      });
      return;
    }

    console.error("Organization creation failed:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create organization",
    });
  }
}

export async function getOrganizationsController(
  req: AuthRequest,
  res: Response
) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const organizations = await getUserOrganizations(userId);

    return res.status(200).json({
      success: true,
      message: "Organizations fetched successfully",
      data: organizations,
    });
  } catch (error) {
    console.error("Get organizations error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch organizations",
    });
  }
}

export async function getOrganizationMembersController(
  req: AuthRequest,
  res: Response
) {
  const userId = req.user?.id;
  const organizationId = req.params.organizationId;

  if (typeof organizationId !== "string" || !organizationId) {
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
    const members = await getOrganizationMembers(
      organizationId,
      userId
    );

    return res.status(200).json({
      success: true,
      message: "Organization members fetched successfully",
      data: members,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "ORGANIZATION_ACCESS_DENIED"
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not an active member of this organization",
      });
    }

    console.error("Get organization members error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch organization members",
    });
  }
}