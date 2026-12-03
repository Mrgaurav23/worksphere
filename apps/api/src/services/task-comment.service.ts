import {
  createTaskComment,
  findTaskCommentsByTaskId,
  findTaskCommentById,
  updateTaskComment,
  deleteTaskComment,
} from "../repositories/task-comment.repository.js";

import { findOrganizationMembership } from "../repositories/team.repository.js";
import { findProjectById } from "../repositories/project.repository.js";
import { findTaskById } from "../repositories/task.repository.js";

// Reusable helper: active organization membership check
async function verifyMembership(
  organizationId: string,
  userId: string
) {
  const membership = await findOrganizationMembership(
    organizationId,
    userId
  );

  if (!membership) {
    throw new Error("ACTIVE_MEMBERSHIP_REQUIRED");
  }

  return membership;
}

// Reusable helper: verify task belongs to given project and organization
async function verifyTaskAccess(
  taskId: string,
  projectId: string,
  organizationId: string
) {
  const project = await findProjectById(
    projectId,
    organizationId
  );

  if (!project) {
    throw new Error("PROJECT_NOT_FOUND");
  }

  const task = await findTaskById(
    taskId,
    projectId,
    organizationId
  );

  if (!task) {
    throw new Error("TASK_NOT_FOUND");
  }

  return task;
}

// Reusable helper: validate comment content
function validateCommentContent(content: string): string {
  const trimmedContent = content.trim();

  if (
    trimmedContent.length < 1 ||
    trimmedContent.length > 5000
  ) {
    throw new Error("INVALID_COMMENT_CONTENT");
  }

  return trimmedContent;
}

// 1. Create task comment
export async function createComment(input: {
  taskId: string;
  projectId: string;
  organizationId: string;
  userId: string;
  content: string;
}) {
  await verifyMembership(
    input.organizationId,
    input.userId
  );

  await verifyTaskAccess(
    input.taskId,
    input.projectId,
    input.organizationId
  );

  const content = validateCommentContent(input.content);

  return createTaskComment({
    taskId: input.taskId,
    organizationId: input.organizationId,
    userId: input.userId,
    content,
  });
}

// 2. Get all comments of a task
export async function getTaskComments(input: {
  taskId: string;
  projectId: string;
  organizationId: string;
  userId: string;
}) {
  await verifyMembership(
    input.organizationId,
    input.userId
  );

  await verifyTaskAccess(
    input.taskId,
    input.projectId,
    input.organizationId
  );

  return findTaskCommentsByTaskId(
    input.taskId,
    input.organizationId
  );
}

// 3. Update an existing comment
export async function editTaskComment(input: {
  commentId: string;
  taskId: string;
  projectId: string;
  organizationId: string;
  userId: string;
  content: string;
}) {
  await verifyMembership(
    input.organizationId,
    input.userId
  );

  await verifyTaskAccess(
    input.taskId,
    input.projectId,
    input.organizationId
  );

  const content = validateCommentContent(input.content);

  const existingComment = await findTaskCommentById(
    input.commentId,
    input.taskId,
    input.organizationId
  );

  if (!existingComment) {
    throw new Error("COMMENT_NOT_FOUND");
  }

  if (existingComment.user_id !== input.userId) {
    throw new Error("COMMENT_FORBIDDEN");
  }

  const updatedComment = await updateTaskComment({
    commentId: input.commentId,
    taskId: input.taskId,
    organizationId: input.organizationId,
    userId: input.userId,
    content,
  });

  if (!updatedComment) {
    throw new Error("COMMENT_NOT_FOUND");
  }

  return updatedComment;
}

// 4. Delete an existing comment
export async function removeTaskComment(input: {
  commentId: string;
  taskId: string;
  projectId: string;
  organizationId: string;
  userId: string;
}) {
  await verifyMembership(
    input.organizationId,
    input.userId
  );

  await verifyTaskAccess(
    input.taskId,
    input.projectId,
    input.organizationId
  );

  const existingComment = await findTaskCommentById(
    input.commentId,
    input.taskId,
    input.organizationId
  );

  if (!existingComment) {
    throw new Error("COMMENT_NOT_FOUND");
  }

  if (existingComment.user_id !== input.userId) {
    throw new Error("COMMENT_FORBIDDEN");
  }

  const deleted = await deleteTaskComment({
    commentId: input.commentId,
    taskId: input.taskId,
    organizationId: input.organizationId,
    userId: input.userId,
  });

  if (!deleted) {
    throw new Error("COMMENT_NOT_FOUND");
  }

  return { message: "Comment deleted successfully" };
}
