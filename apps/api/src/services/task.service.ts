import {
  createTask,
  findTasksByProjectId,
  findTaskById,
  updateTask,
  deleteTask,
} from "../repositories/task.repository.js";

import { findOrganizationMembership } from "../repositories/team.repository.js";
import { findProjectById } from "../repositories/project.repository.js";
import { findMilestoneById } from "../repositories/milestone.repository.js";

const MANAGER_ROLES = [
  "OWNER",
  "ORG_ADMIN",
  "PROJECT_MANAGER",
] as const;

type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "COMPLETED"
  | "CANCELLED";

type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

interface CreateTaskInput {
  organizationId: string;
  projectId: string;
  milestoneId?: string | null;
  userId: string;
  title: string;
  description?: string | null;
  priority?: TaskPriority;
  assignedTo?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
}

interface UpdateTaskInput {
  taskId: string;
  projectId: string;
  organizationId: string;
  userId: string;
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  milestoneId?: string | null;
  assignedTo?: string | null;
  startDate?: string | null;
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
    throw new Error(
      "You are not an active member of this organization"
    );
  }

  return membership;
}

// Verify project belongs to organization.
async function verifyProject(
  projectId: string,
  organizationId: string
) {
  const project = await findProjectById(
    projectId,
    organizationId
  );

  if (!project) {
    throw new Error("Project not found");
  }

  return project;
}

// Verify manager permission.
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
    throw new Error("You do not have permission to manage tasks");
  }

  return membership;
}

// Verify optional milestone belongs to the same project and organization.
async function verifyMilestone(
  milestoneId: string,
  projectId: string,
  organizationId: string
) {
  const milestone = await findMilestoneById(
    milestoneId,
    projectId,
    organizationId
  );

  if (!milestone) {
    throw new Error("Milestone not found in this project");
  }

  return milestone;
}

// Verify assigned user is an active organization member.
async function verifyAssignee(
  organizationId: string,
  assignedTo: string
) {
  const membership = await findOrganizationMembership(
    organizationId,
    assignedTo
  );

  if (!membership) {
    throw new Error("Assigned user is not an active organization member");
  }

  return membership;
}

// Validate task dates.
function validateTaskDates(
  startDate?: string | null,
  dueDate?: string | null
) {
  if (startDate && dueDate && dueDate < startDate) {
    throw new Error("Due date cannot be before start date");
  }
}

// 1. Create task.
export async function createProjectTask(
  input: CreateTaskInput
) {
  await checkManagerPermission(
    input.organizationId,
    input.userId
  );

  await verifyProject(
    input.projectId,
    input.organizationId
  );

  if (input.title.trim().length < 2) {
    throw new Error("Task title must contain at least 2 characters");
  }

  validateTaskDates(input.startDate, input.dueDate);

  if (input.milestoneId) {
    await verifyMilestone(
      input.milestoneId,
      input.projectId,
      input.organizationId
    );
  }

  if (input.assignedTo) {
    await verifyAssignee(
      input.organizationId,
      input.assignedTo
    );
  }

  return createTask({
    organizationId: input.organizationId,
    projectId: input.projectId,
    milestoneId: input.milestoneId,
    title: input.title,
    description: input.description,
    priority: input.priority,
    assignedTo: input.assignedTo,
    createdBy: input.userId,
    startDate: input.startDate,
    dueDate: input.dueDate,
  });
}

// 2. Get all project tasks.
export async function getProjectTasks(
  projectId: string,
  organizationId: string,
  userId: string
) {
  await getActiveMembership(organizationId, userId);

  await verifyProject(projectId, organizationId);

  return findTasksByProjectId(projectId, organizationId);
}

// 3. Get task details.
export async function getTaskDetails(
  taskId: string,
  projectId: string,
  organizationId: string,
  userId: string
) {
  await getActiveMembership(organizationId, userId);

  await verifyProject(projectId, organizationId);

  const task = await findTaskById(
    taskId,
    projectId,
    organizationId
  );

  if (!task) {
    throw new Error("Task not found");
  }

  return task;
}

// 4. Update task.
export async function updateProjectTask(
  input: UpdateTaskInput
) {
  await checkManagerPermission(
    input.organizationId,
    input.userId
  );

  await verifyProject(
    input.projectId,
    input.organizationId
  );

  const existingTask = await findTaskById(
    input.taskId,
    input.projectId,
    input.organizationId
  );

  if (!existingTask) {
    throw new Error("Task not found");
  }

  if (
    input.title !== undefined &&
    input.title.trim().length < 2
  ) {
    throw new Error("Task title must contain at least 2 characters");
  }

  const nextStartDate =
    input.startDate !== undefined
      ? input.startDate
      : existingTask.start_date;

  const nextDueDate =
    input.dueDate !== undefined
      ? input.dueDate
      : existingTask.due_date;

  validateTaskDates(nextStartDate, nextDueDate);

  if (input.milestoneId) {
    await verifyMilestone(
      input.milestoneId,
      input.projectId,
      input.organizationId
    );
  }

  if (input.assignedTo) {
    await verifyAssignee(
      input.organizationId,
      input.assignedTo
    );
  }

  return updateTask(
    input.taskId,
    input.projectId,
    input.organizationId,
    {
      title: input.title,
      description: input.description,
      status: input.status,
      priority: input.priority,
      milestoneId: input.milestoneId,
      assignedTo: input.assignedTo,
      startDate: input.startDate,
      dueDate: input.dueDate,
    }
  );
}

// 5. Delete task.
export async function deleteProjectTask(
  taskId: string,
  projectId: string,
  organizationId: string,
  userId: string
) {
  await checkManagerPermission(organizationId, userId);

  await verifyProject(projectId, organizationId);

  const task = await findTaskById(
    taskId,
    projectId,
    organizationId
  );

  if (!task) {
    throw new Error("Task not found");
  }

  return deleteTask(taskId, projectId, organizationId);
}