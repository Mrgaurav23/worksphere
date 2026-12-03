
import type { Request, Response } from "express";
import { z } from "zod";

import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  createOrganizationProject,
  getOrganizationProjects,
  getProjectDetails,
  updateOrganizationProject,
  deleteOrganizationProject,
} from "../services/project.service.js";

// Reusable UUID validation
const uuidSchema = z.string().uuid();

// Create project validation
const createProjectSchema = z.object({
  organizationId: uuidSchema,
  name: z.string().trim().min(2).max(150),
  description: z.string().max(5000).optional().nullable(),
  startDate: z.string().date().optional().nullable(),
  dueDate: z.string().date().optional().nullable(),
});

// Update project validation
const updateProjectSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  description: z.string().max(5000).optional().nullable(),
  status: z.enum([
    "PLANNING",
    "ACTIVE",
    "ON_HOLD",
    "COMPLETED",
    "CANCELLED",
  ]).optional(),
  startDate: z.string().date().optional().nullable(),
  dueDate: z.string().date().optional().nullable(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required to update project" }
);

// Create project
export async function createProjectController(
  req: AuthRequest,
  res: Response
) {
  try {
    const parsed = createProjectSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid project data",
        errors: parsed.error.flatten(),
      });
    }

    const project = await createOrganizationProject({
      ...parsed.data,
      userId: req.user!.id,
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create project";

    const status = message.includes("not an active member")
      ? 403
      : message.includes("permission")
        ? 403
        : message.includes("must") || message.includes("cannot")
          ? 400
          : 500;

    return res.status(status).json({
      success: false,
      message,
    });
  }
}

// Get all projects of an organization
export async function getProjectsController(
  req: AuthRequest,
  res: Response
) {
  try {
    const parsed = uuidSchema.safeParse(req.params.organizationId);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID",
      });
    }

    const projects = await getOrganizationProjects(
      parsed.data,
      req.user!.id
    );

    return res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch projects";

    return res.status(
      message.includes("not an active member") ? 403 : 500
    ).json({
      success: false,
      message,
    });
  }
}

// Get one project
export async function getProjectDetailsController(
  req: AuthRequest,
  res: Response
) {
  try {
    const projectId = uuidSchema.safeParse(req.params.projectId);
    const organizationId = uuidSchema.safeParse(req.params.organizationId);

    if (!projectId.success || !organizationId.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid project or organization ID",
      });
    }

    const project = await getProjectDetails(
      projectId.data,
      organizationId.data,
      req.user!.id
    );

    return res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch project";

    const status = message === "Project not found"
      ? 404
      : message.includes("not an active member")
        ? 403
        : 500;

    return res.status(status).json({
      success: false,
      message,
    });
  }
}

// Update project
export async function updateProjectController(
  req: AuthRequest,
  res: Response
) {
  try {
    const projectId = uuidSchema.safeParse(req.params.projectId);
    const organizationId = uuidSchema.safeParse(req.body.organizationId);
    const parsed = updateProjectSchema.safeParse(req.body);

    if (!projectId.success || !organizationId.success || !parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid project update data",
        errors: parsed.success ? undefined : parsed.error.flatten(),
      });
    }

    const project = await updateOrganizationProject({
      projectId: projectId.data,
      organizationId: organizationId.data,
      userId: req.user!.id,
      ...parsed.data,
    });

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: project,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update project";

    const status = message === "Project not found"
      ? 404
      : message.includes("not an active member") ||
          message.includes("permission")
        ? 403
        : message.includes("must") || message.includes("cannot")
          ? 400
          : 500;

    return res.status(status).json({
      success: false,
      message,
    });
  }
}

// Delete project
export async function deleteProjectController(
  req: AuthRequest,
  res: Response
) {
  try {
    const projectId = uuidSchema.safeParse(req.params.projectId);
    const organizationId = uuidSchema.safeParse(req.query.organizationId);

    if (!projectId.success || !organizationId.success) {
      return res.status(400).json({
        success: false,
        message: "Valid projectId and organizationId are required",
      });
    }

    await deleteOrganizationProject(
      projectId.data,
      organizationId.data,
      req.user!.id
    );

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete project";

    const status = message === "Project not found"
      ? 404
      : message.includes("not an active member") ||
          message.includes("permission")
        ? 403
        : 500;

    return res.status(status).json({
      success: false,
      message,
    });
  }
}
