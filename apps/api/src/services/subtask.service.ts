import {
  createSubtask,
  findSubtasksByTaskId,
  findSubtaskById,
  updateSubtask,
  toggleSubtaskCompletion,
  deleteSubtask,
} from "../repositories/subtask.repository.js";

import type { SubtaskRecord } from "../repositories/subtask.repository.js";

import { findOrganizationMembership } from "../repositories/team.repository.js";
import { findProjectById } from "../repositories/project.repository.js";
import { findTaskById } from "../repositories/task.repository.js";

interface CreateSubtaskInput {
  taskId: string;
  projectId: string;
  organizationId: string;
  title: string;
  userId: string;
}

interface SubtaskAccessInput {
  subtaskId: string;
  taskId: string;
  projectId: string;
  organizationId: string;
  userId: string;
}

interface UpdateSubtaskInput extends SubtaskAccessInput {
  title: string;
}

// Verify active organization membership
async function verifyMembership(
  organizationId: string,
  userId: string
): Promise<void> {
  const membership = await findOrganizationMembership(
    organizationId,
    userId
  );

  if (!membership || membership.status !== "ACTIVE") {
    throw new Error("ACTIVE_MEMBERSHIP_REQUIRED");
  }
}

// Verify project and task belong to the same organization
async function verifyTaskAccess(
  taskId: string,
  projectId: string,
  organizationId: string
): Promise<void> {
  const project = await findProjectById(projectId, organizationId);

  if (!project) {
    throw new Error("PROJECT_NOT_FOUND");
  }

  const task = await findTaskById(taskId, projectId, organizationId);

  if (!task) {
    throw new Error("TASK_NOT_FOUND");
  }
}

// Create subtask
export async function createTaskSubtask(
  input: CreateSubtaskInput
): Promise<SubtaskRecord> {
  await verifyMembership(input.organizationId, input.userId);

  await verifyTaskAccess(
    input.taskId,
    input.projectId,
    input.organizationId
  );

  const title = input.title.trim();

  if (title.length < 2 || title.length > 200) {
    throw new Error("INVALID_SUBTASK_TITLE");
  }

  return createSubtask({
    taskId: input.taskId,
    organizationId: input.organizationId,
    title,
    createdBy: input.userId,
  });
}

// Get all subtasks
export async function getTaskSubtasks(
  taskId: string,
  projectId: string,
  organizationId: string,
  userId: string
): Promise<SubtaskRecord[]> {
  await verifyMembership(organizationId, userId);
  await verifyTaskAccess(taskId, projectId, organizationId);

  return findSubtasksByTaskId(taskId, organizationId);
}

// Verify subtask belongs to task
async function verifySubtaskAccess(
  input: SubtaskAccessInput
): Promise<SubtaskRecord> {
  await verifyMembership(input.organizationId, input.userId);

  await verifyTaskAccess(
    input.taskId,
    input.projectId,
    input.organizationId
  );

  const subtask = await findSubtaskById(
    input.subtaskId,
    input.taskId,
    input.organizationId
  );

  if (!subtask) {
    throw new Error("SUBTASK_NOT_FOUND");
  }

  return subtask;
}

// Update subtask title
export async function updateTaskSubtask(
  input: UpdateSubtaskInput
): Promise<SubtaskRecord> {
  await verifySubtaskAccess(input);

  const title = input.title.trim();

  if (title.length < 2 || title.length > 200) {
    throw new Error("INVALID_SUBTASK_TITLE");
  }

  const updated = await updateSubtask(
    input.subtaskId,
    input.taskId,
    input.organizationId,
    { title }
  );

  if (!updated) {
    throw new Error("SUBTASK_NOT_FOUND");
  }

  return updated;
}

// Toggle completion status
export async function toggleTaskSubtaskCompletion(
  input: SubtaskAccessInput
): Promise<SubtaskRecord> {
  await verifySubtaskAccess(input);

  const updated = await toggleSubtaskCompletion(
    input.subtaskId,
    input.taskId,
    input.organizationId
  );

  if (!updated) {
    throw new Error("SUBTASK_NOT_FOUND");
  }

  return updated;
}

// Delete subtask
export async function deleteTaskSubtask(
  input: SubtaskAccessInput
): Promise<void> {
  await verifySubtaskAccess(input);

  const deleted = await deleteSubtask(
    input.subtaskId,
    input.taskId,
    input.organizationId
  );

  if (!deleted) {
    throw new Error("SUBTASK_NOT_FOUND");
  }
}
