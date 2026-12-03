import { pool } from "../config/db.js";
import type { QueryResultRow } from "pg";

export interface SubtaskRecord extends QueryResultRow {
  id: string;
  task_id: string;
  organization_id: string;
  title: string;
  is_completed: boolean;
  created_by: string;
  completed_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

interface CreateSubtaskInput {
  taskId: string;
  organizationId: string;
  title: string;
  createdBy: string;
}

interface UpdateSubtaskInput {
  title: string;
}

// Create a new subtask
export async function createSubtask(
  input: CreateSubtaskInput
): Promise<SubtaskRecord> {
  const result = await pool.query<SubtaskRecord>(
    `INSERT INTO subtasks (
       task_id,
       organization_id,
       title,
       created_by
     )
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [
      input.taskId,
      input.organizationId,
      input.title.trim(),
      input.createdBy,
    ]
  );

  return result.rows[0];
}

// Get all subtasks of a task
export async function findSubtasksByTaskId(
  taskId: string,
  organizationId: string
): Promise<SubtaskRecord[]> {
  const result = await pool.query<SubtaskRecord>(
    `SELECT *
     FROM subtasks
     WHERE task_id = $1
       AND organization_id = $2
     ORDER BY created_at ASC`,
    [taskId, organizationId]
  );

  return result.rows;
}

// Find one subtask
export async function findSubtaskById(
  subtaskId: string,
  taskId: string,
  organizationId: string
): Promise<SubtaskRecord | null> {
  const result = await pool.query<SubtaskRecord>(
    `SELECT *
     FROM subtasks
     WHERE id = $1
       AND task_id = $2
       AND organization_id = $3
     LIMIT 1`,
    [subtaskId, taskId, organizationId]
  );

  return result.rows[0] ?? null;
}

// Update subtask title
export async function updateSubtask(
  subtaskId: string,
  taskId: string,
  organizationId: string,
  input: UpdateSubtaskInput
): Promise<SubtaskRecord | null> {
  const result = await pool.query<SubtaskRecord>(
    `UPDATE subtasks
     SET title = $4,
         updated_at = NOW()
     WHERE id = $1
       AND task_id = $2
       AND organization_id = $3
     RETURNING *`,
    [
      subtaskId,
      taskId,
      organizationId,
      input.title.trim(),
    ]
  );

  return result.rows[0] ?? null;
}

// Toggle subtask completion
export async function toggleSubtaskCompletion(
  subtaskId: string,
  taskId: string,
  organizationId: string
): Promise<SubtaskRecord | null> {
  const result = await pool.query<SubtaskRecord>(
    `UPDATE subtasks
     SET is_completed = NOT is_completed,
         completed_at = CASE
           WHEN is_completed = FALSE THEN NOW()
           ELSE NULL
         END,
         updated_at = NOW()
     WHERE id = $1
       AND task_id = $2
       AND organization_id = $3
     RETURNING *`,
    [subtaskId, taskId, organizationId]
  );

  return result.rows[0] ?? null;
}

// Delete subtask
export async function deleteSubtask(
  subtaskId: string,
  taskId: string,
  organizationId: string
): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM subtasks
     WHERE id = $1
       AND task_id = $2
       AND organization_id = $3
     RETURNING id`,
    [subtaskId, taskId, organizationId]
  );

  return (result.rowCount ?? 0) > 0;
}
