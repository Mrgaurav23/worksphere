import {
  createMilestone,
  findMilestonesByProjectId,
  findMilestoneById,
  updateMilestone,
  deleteMilestone,
} from "../repositories/milestone.repository.js";

import { findOrganizationMembership } from "../repositories/team.repository.js";
import { findProjectById } from "../repositories/project.repository.js";

const MANAGER_ROLES = [
  "OWNER",
  "ORG_ADMIN",
  "PROJECT_MANAGER",
] as const;

type MilestoneStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "BLOCKED";

interface CreateMilestoneInput {
  projectId: string;
  organizationId: string;
  userId: string;
  name: string;
  description?: string | null;
  dueDate?: string | null;
}

interface UpdateMilestoneInput {
  milestoneId: string;
  projectId: string;
  organizationId: string;
  userId: string;
  name?: string;
  description?: string | null;
  status?: MilestoneStatus;
  dueDate?: string | null;
}

// Verify active organization membership.
async function getActiveMembership(
  organizationId: string,
  userId: string
) {
  const membership = await findOrganizationMembership(
    organizationId,
    userId
  );

  if (!membership) {
    throw new Error("You are not an active member of this organization");
  }

  return membership;
}

// Verify project belongs to the organization.
async function verifyProject(
  projectId: string,
  organizationId: string
) {
  const project = await findProjectById(projectId, organizationId);

  if (!project) {
    throw new Error("Project not found");
  }

  return project;
}

// Check manager permissions.
async function checkManagerPermission(
  organizationId: string,
  userId: string
) {
  const membership = await getActiveMembership(
    organizationId,
    userId
  );

  if (
    !MANAGER_ROLES.includes(
      membership.role as (typeof MANAGER_ROLES)[number]
    )
  ) {
    throw new Error("You do not have permission to manage milestones");
  }

  return membership;
}

// Create milestone.
export async function createProjectMilestone(
  input: CreateMilestoneInput
) {
  await checkManagerPermission(
    input.organizationId,
    input.userId
  );

  await verifyProject(
    input.projectId,
    input.organizationId
  );

  if (input.name.trim().length < 2) {
    throw new Error("Milestone name must contain at least 2 characters");
  }

  return createMilestone({
    projectId: input.projectId,
    organizationId: input.organizationId,
    name: input.name,
    description: input.description,
    dueDate: input.dueDate,
    createdBy: input.userId,
  });
}

// Get all milestones of a project.
export async function getProjectMilestones(
  projectId: string,
  organizationId: string,
  userId: string
) {
  await getActiveMembership(organizationId, userId);

  await verifyProject(projectId, organizationId);

  return findMilestonesByProjectId(projectId, organizationId);
}

// Get milestone details.
export async function getMilestoneDetails(
  milestoneId: string,
  projectId: string,
  organizationId: string,
  userId: string
) {
  await getActiveMembership(organizationId, userId);

  await verifyProject(projectId, organizationId);

  const milestone = await findMilestoneById(
    milestoneId,
    projectId,
    organizationId
  );

  if (!milestone) {
    throw new Error("Milestone not found");
  }

  return milestone;
}

// Update milestone.
export async function updateProjectMilestone(
  input: UpdateMilestoneInput
) {
  await checkManagerPermission(
    input.organizationId,
    input.userId
  );

  await verifyProject(input.projectId, input.organizationId);

  const existingMilestone = await findMilestoneById(
    input.milestoneId,
    input.projectId,
    input.organizationId
  );

  if (!existingMilestone) {
    throw new Error("Milestone not found");
  }

  if (input.name !== undefined && input.name.trim().length < 2) {
    throw new Error("Milestone name must contain at least 2 characters");
  }

  return updateMilestone(
    input.milestoneId,
    input.projectId,
    input.organizationId,
    {
      name: input.name,
      description: input.description,
      status: input.status,
      dueDate: input.dueDate,
    }
  );
}

// Delete milestone.
export async function deleteProjectMilestone(
  milestoneId: string,
  projectId: string,
  organizationId: string,
  userId: string
) {
  await checkManagerPermission(organizationId, userId);

  await verifyProject(projectId, organizationId);

  const milestone = await findMilestoneById(
    milestoneId,
    projectId,
    organizationId
  );

  if (!milestone) {
    throw new Error("Milestone not found");
  }

  return deleteMilestone(
    milestoneId,
    projectId,
    organizationId
  );
}
