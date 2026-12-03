import { pool } from "../config/db.js";
import type { QueryResultRow } from "pg";

export interface MilestoneRecord extends QueryResultRow {
  id: string;
  project_id: string;
  organization_id: string;
  name: string;
  description: string | null;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED";
  due_date: string | null;
  completed_at: Date | null;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

interface CreateMilestoneInput {
  projectId: string;
  organizationId: string;
  name: string;
  description?: string | null;
  dueDate?: string | null;
  createdBy: string;
}

// Create a milestone
export async function createMilestone(
  input: CreateMilestoneInput
): Promise<MilestoneRecord> {
  const result = await pool.query<MilestoneRecord>(
    `INSERT INTO milestones (
      project_id,
      organization_id,
      name,
      description,
      due_date,
      created_by
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *`,
    [
      input.projectId,
      input.organizationId,
      input.name.trim(),
      input.description?.trim() || null,
      input.dueDate || null,
      input.createdBy,
    ]
  );

  return result.rows[0];
}

// Get all milestones of a project
export async function findMilestonesByProjectId(
  projectId: string,
  organizationId: string
): Promise<MilestoneRecord[]> {
  const result = await pool.query<MilestoneRecord>(
    `SELECT *
     FROM milestones
     WHERE project_id = $1
       AND organization_id = $2
     ORDER BY due_date ASC NULLS LAST, created_at DESC`,
    [projectId, organizationId]
  );

  return result.rows;
}

// Get one milestone
export async function findMilestoneById(
  milestoneId: string,
  projectId: string,
  organizationId: string
): Promise<MilestoneRecord | null> {
  const result = await pool.query<MilestoneRecord>(
    `SELECT *
     FROM milestones
     WHERE id = $1
       AND project_id = $2
       AND organization_id = $3
     LIMIT 1`,
    [milestoneId, projectId, organizationId]
  );

  return result.rows[0] ?? null;
}

// Update milestone
export async function updateMilestone(
  milestoneId: string,
  projectId: string,
  organizationId: string,
  input: {
    name?: string;
    description?: string | null;
    status?: MilestoneRecord["status"];
    dueDate?: string | null;
  }
): Promise<MilestoneRecord | null> {
  const result = await pool.query<MilestoneRecord>(
    `UPDATE milestones
     SET
       name = COALESCE($4, name),
       description = CASE
         WHEN $5::boolean THEN $6
         ELSE description
       END,
       status = COALESCE($7, status),
       due_date = CASE
         WHEN $8::boolean THEN $9::date
         ELSE due_date
       END,
       completed_at = CASE
         WHEN $7 = 'COMPLETED' THEN COALESCE(completed_at, NOW())
         WHEN $7 IS NOT NULL THEN NULL
         ELSE completed_at
       END,
       updated_at = NOW()
     WHERE id = $1
       AND project_id = $2
       AND organization_id = $3
     RETURNING *`,
    [
      milestoneId,
      projectId,
      organizationId,
      input.name?.trim() || null,
      input.description !== undefined,
      input.description?.trim() || null,
      input.status || null,
      input.dueDate !== undefined,
      input.dueDate || null,
    ]
  );

  return result.rows[0] ?? null;
}

// Delete milestone
export async function deleteMilestone(
  milestoneId: string,
  projectId: string,
  organizationId: string
): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM milestones
     WHERE id = $1
       AND project_id = $2
       AND organization_id = $3`,
    [milestoneId, projectId, organizationId]
  );

  return (result.rowCount ?? 0) > 0;
}
