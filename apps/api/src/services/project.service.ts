
import {
  createProject,
  findProjectsByOrganizationId,
  findProjectById,
  updateProject,
  deleteProject,
} from "../repositories/project.repository.js";

import { findOrganizationMembership } from "../repositories/team.repository.js";

const PROJECT_MANAGER_ROLES = [
  "OWNER",
  "ORG_ADMIN",
  "PROJECT_MANAGER",
] as const;

type ProjectStatus =
  | "PLANNING"
  | "ACTIVE"
  | "ON_HOLD"
  | "COMPLETED"
  | "CANCELLED";

interface CreateProjectInput {
  organizationId: string;
  userId: string;
  name: string;
  description?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
}

interface UpdateProjectInput {
  projectId: string;
  organizationId: string;
  userId: string;
  name?: string;
  description?: string | null;
  status?: ProjectStatus;
  startDate?: string | null;
  dueDate?: string | null;
}

// Check whether the user is an active organization member.
async function getActiveMembership(organizationId: string, userId: string) {
  const membership = await findOrganizationMembership(
    organizationId,
    userId
  );

  if (!membership) {
    throw new Error("You are not an active member of this organization");
  }

  return membership;
}

// Check whether the user has permission to manage projects.
async function checkProjectManagerPermission(
  organizationId: string,
  userId: string
) {
  const membership = await getActiveMembership(organizationId, userId);

  if (
    !PROJECT_MANAGER_ROLES.includes(
      membership.role as (typeof PROJECT_MANAGER_ROLES)[number]
    )
  ) {
    throw new Error("You do not have permission to manage projects");
  }

  return membership;
}

// Create a new project.
export async function createOrganizationProject(
  input: CreateProjectInput
) {
  await checkProjectManagerPermission(
    input.organizationId,
    input.userId
  );

  if (input.name.trim().length < 2) {
    throw new Error("Project name must contain at least 2 characters");
  }

  if (
    input.startDate &&
    input.dueDate &&
    input.dueDate < input.startDate
  ) {
    throw new Error("Due date cannot be before start date");
  }

  return createProject({
    organizationId: input.organizationId,
    name: input.name,
    description: input.description,
    startDate: input.startDate,
    dueDate: input.dueDate,
    createdBy: input.userId,
  });
}

// Get all projects belonging to an organization.
export async function getOrganizationProjects(
  organizationId: string,
  userId: string
) {
  await getActiveMembership(organizationId, userId);

  return findProjectsByOrganizationId(organizationId);
}

// Get one project by ID.
export async function getProjectDetails(
  projectId: string,
  organizationId: string,
  userId: string
) {
  await getActiveMembership(organizationId, userId);

  const project = await findProjectById(projectId, organizationId);

  if (!project) {
    throw new Error("Project not found");
  }

  return project;
}

// Update project details.
export async function updateOrganizationProject(
  input: UpdateProjectInput
) {
  await checkProjectManagerPermission(
    input.organizationId,
    input.userId
  );

  const existingProject = await findProjectById(
    input.projectId,
    input.organizationId
  );

  if (!existingProject) {
    throw new Error("Project not found");
  }

  const startDate =
    input.startDate !== undefined
      ? input.startDate
      : existingProject.start_date;

  const dueDate =
    input.dueDate !== undefined
      ? input.dueDate
      : existingProject.due_date;

  if (startDate && dueDate && dueDate < startDate) {
    throw new Error("Due date cannot be before start date");
  }

  if (input.name !== undefined && input.name.trim().length < 2) {
    throw new Error("Project name must contain at least 2 characters");
  }

  return updateProject(
    input.projectId,
    input.organizationId,
    {
      name: input.name,
      description: input.description,
      status: input.status,
      startDate: input.startDate,
      dueDate: input.dueDate,
    }
  );
}

// Delete a project.
export async function deleteOrganizationProject(
  projectId: string,
  organizationId: string,
  userId: string
) {
  await checkProjectManagerPermission(organizationId, userId);

  const project = await findProjectById(projectId, organizationId);

  if (!project) {
    throw new Error("Project not found");
  }

  return deleteProject(projectId, organizationId);
}
