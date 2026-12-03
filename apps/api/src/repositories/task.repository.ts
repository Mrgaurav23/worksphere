import { pool } from "../config/db.js";
import type { QueryResultRow } from "pg";

// Task database record
export interface TaskRecord extends QueryResultRow {
  id: string;
  organization_id: string;
  project_id: string;
  milestone_id: string | null;
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "COMPLETED" | "CANCELLED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  assigned_to: string | null;
  created_by: string;
  start_date: string | null;
  due_date: string | null;
  completed_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

// Input for creating a task
interface CreateTaskInput {
  organizationId: string;
  projectId: string;
  milestoneId?: string | null;
  title: string;
  description?: string | null;
  priority?: TaskRecord["priority"];
  assignedTo?: string | null;
  createdBy: string;
  startDate?: string | null;
  dueDate?: string | null;
}

// Input for updating a task
interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  status?: TaskRecord["status"];
  priority?: TaskRecord["priority"];
  milestoneId?: string | null;
  assignedTo?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
}

// Reusable columns for task queries
const TASK_COLUMNS = `
  id,
  organization_id,
  project_id,
  milestone_id,
  title,
  description,
  status,
  priority,
  assigned_to,
  created_by,
  start_date,
  due_date,
  completed_at,
  created_at,
  updated_at
`;

// 1. Create task
export async function createTask(
  input: CreateTaskInput
): Promise<TaskRecord> {
  const result = await pool.query<TaskRecord>(
    `INSERT INTO tasks (
      organization_id,
      project_id,
      milestone_id,
      title,
      description,
      priority,
      assigned_to,
      created_by,
      start_date,
      due_date
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
    RETURNING ${TASK_COLUMNS}`,
    [
      input.organizationId,
      input.projectId,
      input.milestoneId ?? null,
      input.title.trim(),
      input.description ?? null,
      input.priority ?? "MEDIUM",
      input.assignedTo ?? null,
      input.createdBy,
      input.startDate ?? null,
      input.dueDate ?? null,
    ]
  );

  return result.rows[0];
}

// 2. Get all tasks of a project
export async function findTasksByProjectId(
  projectId: string,
  organizationId: string
): Promise<TaskRecord[]> {
  const result = await pool.query<TaskRecord>(
    `SELECT ${TASK_COLUMNS}
     FROM tasks
     WHERE project_id = $1
       AND organization_id = $2
     ORDER BY created_at DESC`,
    [projectId, organizationId]
  );

  return result.rows;
}

// 3. Get task by ID
export async function findTaskById(
  taskId: string,
  projectId: string,
  organizationId: string
): Promise<TaskRecord | null> {
  const result = await pool.query<TaskRecord>(
    `SELECT ${TASK_COLUMNS}
     FROM tasks
     WHERE id = $1
       AND project_id = $2
       AND organization_id = $3
     LIMIT 1`,
    [taskId, projectId, organizationId]
  );

  return result.rows[0] ?? null;
}

// 4. Update task
export async function updateTask(
  taskId: string,
  projectId: string,
  organizationId: string,
  input: UpdateTaskInput
): Promise<TaskRecord | null> {
  const result = await pool.query<TaskRecord>(
    `UPDATE tasks
     SET
       title = COALESCE($4, title),
       description = CASE WHEN $5::boolean THEN $6::text ELSE description END,
       status = COALESCE($7, status),
       priority = COALESCE($8, priority),
       milestone_id = CASE WHEN $9::boolean THEN $10::uuid ELSE milestone_id END,
       assigned_to = CASE WHEN $11::boolean THEN $12::uuid ELSE assigned_to END,
       start_date = CASE WHEN $13::boolean THEN $14::date ELSE start_date END,
       due_date = CASE WHEN $15::boolean THEN $16::date ELSE due_date END,
       completed_at = CASE
         WHEN $7::task_status = 'COMPLETED' THEN NOW()
         WHEN $7::task_status IS NOT NULL THEN NULL
         ELSE completed_at
       END,
       updated_at = NOW()
     WHERE id = $1
       AND project_id = $2
       AND organization_id = $3
     RETURNING ${TASK_COLUMNS}`,
    [
      taskId,
      projectId,
      organizationId,
      input.title ?? null,
      input.description !== undefined,
      input.description ?? null,
      input.status ?? null,
      input.priority ?? null,
      input.milestoneId !== undefined,
      input.milestoneId ?? null,
      input.assignedTo !== undefined,
      input.assignedTo ?? null,
      input.startDate !== undefined,
      input.startDate ?? null,
      input.dueDate !== undefined,
      input.dueDate ?? null,
    ]
  );

  return result.rows[0] ?? null;
}

// 5. Delete task
export async function deleteTask(
  taskId: string,
  projectId: string,
  organizationId: string
): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM tasks
     WHERE id = $1
       AND project_id = $2
       AND organization_id = $3
     RETURNING id`,
    [taskId, projectId, organizationId]
  );

  return (result.rowCount ?? 0) > 0;
}
