import { pool } from "../config/db.js";
import type { QueryResultRow } from "pg";

// Database se milne wale comment ka TypeScript structure
export interface TaskCommentRecord extends QueryResultRow {
  id: string;
  task_id: string;
  organization_id: string;
  user_id: string;
  user_name: string;
  content: string;
  created_at: Date;
  updated_at: Date;
}

// Comment create karne ke liye input structure
interface CreateTaskCommentInput {
  taskId: string;
  organizationId: string;
  userId: string;
  content: string;
}

// Comment update karne ke liye input structure
interface UpdateTaskCommentInput {
  commentId: string;
  taskId: string;
  organizationId: string;
  userId: string;
  content: string;
}

// Comment delete karne ke liye input structure
interface DeleteTaskCommentInput {
  commentId: string;
  taskId: string;
  organizationId: string;
  userId: string;
}

// 1. Create a new task comment
export async function createTaskComment(
  input: CreateTaskCommentInput
): Promise<TaskCommentRecord> {
  const result = await pool.query<TaskCommentRecord>(
    `INSERT INTO task_comments (
      task_id,
      organization_id,
      user_id,
      content
    )
    VALUES ($1, $2, $3, $4)
    RETURNING
      id,
      task_id,
      organization_id,
      user_id,
      content,
      created_at,
      updated_at`,
    [
      input.taskId,
      input.organizationId,
      input.userId,
      input.content.trim(),
    ]
  );

  return {
    ...result.rows[0],
    user_name: "",
  };
}

// 2. Get all comments of a task
export async function findTaskCommentsByTaskId(
  taskId: string,
  organizationId: string
): Promise<TaskCommentRecord[]> {
  const result = await pool.query<TaskCommentRecord>(
    `SELECT
      tc.id,
      tc.task_id,
      tc.organization_id,
      tc.user_id,
      u.name AS user_name,
      tc.content,
      tc.created_at,
      tc.updated_at
    FROM task_comments tc
    INNER JOIN users u ON u.id = tc.user_id
    WHERE tc.task_id = $1
      AND tc.organization_id = $2
    ORDER BY tc.created_at ASC`,
    [taskId, organizationId]
  );

  return result.rows;
}

// 3. Find a specific comment
export async function findTaskCommentById(
  commentId: string,
  taskId: string,
  organizationId: string
): Promise<TaskCommentRecord | null> {
  const result = await pool.query<TaskCommentRecord>(
    `SELECT
      tc.id,
      tc.task_id,
      tc.organization_id,
      tc.user_id,
      u.name AS user_name,
      tc.content,
      tc.created_at,
      tc.updated_at
    FROM task_comments tc
    INNER JOIN users u ON u.id = tc.user_id
    WHERE tc.id = $1
      AND tc.task_id = $2
      AND tc.organization_id = $3
    LIMIT 1`,
    [commentId, taskId, organizationId]
  );

  return result.rows[0] ?? null;
}

// 4. Update comment (only its author can update)
export async function updateTaskComment(
  input: UpdateTaskCommentInput
): Promise<TaskCommentRecord | null> {
  const result = await pool.query<TaskCommentRecord>(
    `UPDATE task_comments
    SET
      content = $5,
      updated_at = NOW()
    WHERE id = $1
      AND task_id = $2
      AND organization_id = $3
      AND user_id = $4
    RETURNING
      id,
      task_id,
      organization_id,
      user_id,
      content,
      created_at,
      updated_at`,
    [
      input.commentId,
      input.taskId,
      input.organizationId,
      input.userId,
      input.content.trim(),
    ]
  );

  if (!result.rows[0]) {
    return null;
  }

  return {
    ...result.rows[0],
    user_name: "",
  };
}

// 5. Delete comment (only its author can delete)
export async function deleteTaskComment(
  input: DeleteTaskCommentInput
): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM task_comments
    WHERE id = $1
      AND task_id = $2
      AND organization_id = $3
      AND user_id = $4
    RETURNING id`,
    [
      input.commentId,
      input.taskId,
      input.organizationId,
      input.userId,
    ]
  );

  return (result.rowCount ?? 0) > 0;
}
