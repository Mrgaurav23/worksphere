
import type { Response } from "express";
import { z } from "zod";

import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  createOrganizationTeam,
  getOrganizationTeams,
  addMemberToTeam,
  getTeamMembers,
  removeMemberFromTeam,
  updateOrganizationTeam,
  deleteOrganizationTeam,
} from "../services/team.service.js";


// Validation Schemas

const createTeamSchema = z.object({
  organizationId: z.string().uuid(),
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1000).optional(),
});

const organizationIdSchema = z.string().uuid();

const addTeamMemberSchema = z.object({
  organizationId: z.string().uuid(),
  userId: z.string().uuid(),
});

const teamParamsSchema = z.object({
  organizationId: z.string().uuid(),
  teamId: z.string().uuid(),
});

const removeTeamMemberSchema = z.object({
  organizationId: z.string().uuid(),
  userId: z.string().uuid(),
});

const updateTeamSchema = z.object({
  organizationId: z.string().uuid(),
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1000).nullable().optional(),
});

const deleteTeamSchema = z.object({
  organizationId: z.string().uuid(),
});


// 1. Create Team


export async function createTeamController(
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

    const parsed = createTeamSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid team data",
        errors: parsed.error.flatten(),
      });
    }

    const team = await createOrganizationTeam({
      ...parsed.data,
      userId,
    });

    return res.status(201).json({
      success: true,
      message: "Team created successfully",
      data: team,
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
        message: "Insufficient permissions",
      });
    }

    if (message === "TEAM_NAME_ALREADY_EXISTS") {
      return res.status(409).json({
        success: false,
        message: "Team name already exists",
      });
    }

    if (message === "INVALID_TEAM_NAME") {
      return res.status(400).json({
        success: false,
        message: "Invalid team name",
      });
    }

    console.error("Create team error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create team",
    });
  }
}


// 2. Get Organization Teams


export async function getTeamsController(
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

    const parsed = organizationIdSchema.safeParse(
      req.params.organizationId
    );

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID",
      });
    }

    const teams = await getOrganizationTeams(
      parsed.data,
      userId
    );

    return res.status(200).json({
      success: true,
      message: "Teams fetched successfully",
      data: teams,
    });

  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "ORGANIZATION_ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Organization access denied",
      });
    }

    console.error("Get teams error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch teams",
    });
  }
}


// 3. Add Team Member

export async function addTeamMemberController(
  req: AuthRequest,
  res: Response
) {
  try {
    const addedBy = req.user?.id;

    if (!addedBy) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Validate team ID from URL
    const teamId = z.string().uuid().safeParse(
      req.params.teamId
    );

    if (!teamId.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid team ID",
      });
    }

    // Validate request body
    const parsed = addTeamMemberSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid request data",
        errors: parsed.error.flatten(),
      });
    }

    const member = await addMemberToTeam({
      teamId: teamId.data,
      organizationId: parsed.data.organizationId,
      userId: parsed.data.userId,
      addedBy,
    });

    return res.status(201).json({
      success: true,
      message: "Team member added successfully",
      data: member,
    });

  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "TEAM_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    if (message === "ORGANIZATION_ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Organization access denied",
      });
    }

    if (message === "INSUFFICIENT_PERMISSIONS") {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions",
      });
    }

    if (message === "TARGET_USER_NOT_ORGANIZATION_MEMBER") {
      return res.status(400).json({
        success: false,
        message: "User is not an active organization member",
      });
    }

    if (message === "USER_ALREADY_IN_TEAM") {
      return res.status(409).json({
        success: false,
        message: "User is already in this team",
      });
    }

    console.error("Add team member error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add team member",
    });
  }
}


// 4. Get Team Members


export async function getTeamMembersController(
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

    const parsed = teamParamsSchema.safeParse(req.params);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid team or organization ID",
      });
    }

    const members = await getTeamMembers({
      ...parsed.data,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Team members fetched successfully",
      data: members,
    });

  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "ORGANIZATION_ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Organization access denied",
      });
    }

    if (message === "TEAM_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    console.error("Get team members error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch team members",
    });
  }
}


// 5. Remove Team Member


export async function removeTeamMemberController(
  req: AuthRequest,
  res: Response
) {
  try {
    const removedBy = req.user?.id;

    if (!removedBy) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Validate team ID from URL
    const teamId = z.string().uuid().safeParse(
      req.params.teamId
    );

    if (!teamId.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid team ID",
      });
    }

    // Validate request body
    const parsed = removeTeamMemberSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid request data",
        errors: parsed.error.flatten(),
      });
    }

    await removeMemberFromTeam({
      teamId: teamId.data,
      organizationId: parsed.data.organizationId,
      userId: parsed.data.userId,
      removedBy,
    });

    return res.status(200).json({
      success: true,
      message: "Team member removed successfully",
    });

  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "TEAM_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    if (message === "ORGANIZATION_ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Organization access denied",
      });
    }

    if (message === "INSUFFICIENT_PERMISSIONS") {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions",
      });
    }

    if (message === "TEAM_MEMBER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Team member not found",
      });
    }

    console.error("Remove team member error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove team member",
    });
  }
}



export async function updateTeamController(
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

    const teamId = z.string().uuid().safeParse(
      req.params.teamId
    );

    if (!teamId.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid team ID",
      });
    }

    const parsed = updateTeamSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid team data",
        errors: parsed.error.flatten(),
      });
    }

    const team = await updateOrganizationTeam({
      teamId: teamId.data,
      ...parsed.data,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Team updated successfully",
      data: team,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "TEAM_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    if (message === "ORGANIZATION_ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Organization access denied",
      });
    }

    if (message === "INSUFFICIENT_PERMISSIONS") {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions",
      });
    }

    if (message === "TEAM_NAME_ALREADY_EXISTS") {
      return res.status(409).json({
        success: false,
        message: "Team name already exists",
      });
    }

    if (message === "INVALID_TEAM_NAME") {
      return res.status(400).json({
        success: false,
        message: "Invalid team name",
      });
    }

    console.error("Update team error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update team",
    });
  }
}



export async function deleteTeamController(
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

    const teamId = z.string().uuid().safeParse(
      req.params.teamId
    );

    if (!teamId.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid team ID",
      });
    }

    const parsed = deleteTeamSchema.safeParse(req.query);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID",
        errors: parsed.error.flatten(),
      });
    }

    await deleteOrganizationTeam({
      teamId: teamId.data,
      organizationId: parsed.data.organizationId,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Team deleted successfully",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "TEAM_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    if (message === "ORGANIZATION_ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Organization access denied",
      });
    }

    if (message === "INSUFFICIENT_PERMISSIONS") {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions",
      });
    }

    console.error("Delete team error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete team",
    });
  }
}
