
import { pool } from "../config/db.js";
import type { QueryResultRow } from "pg";

export interface ProjectRecord extends QueryResultRow {
  id: string;
  organization_id: string;
  name: string;
  description: string | null;
  status: "PLANNING" | "ACTIVE" | "ON_HOLD" | "COMPLETED" | "CANCELLED";
  start_date: string | null;
  due_date: string | null;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

interface CreateProjectInput {
  organizationId: string;
  name: string;
  description?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  createdBy: string;
}

export async function createProject(
  input: CreateProjectInput
): Promise<ProjectRecord> {
  const result = await pool.query<ProjectRecord>(
    `INSERT INTO projects (
      organization_id, name, description,
      start_date, due_date, created_by
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *`,
    [
      input.organizationId,
      input.name.trim(),
      input.description?.trim() || null,
      input.startDate || null,
      input.dueDate || null,
      input.createdBy,
    ]
  );

  return result.rows[0];
}

export async function findProjectsByOrganizationId(
  organizationId: string
): Promise<ProjectRecord[]> {
  const result = await pool.query<ProjectRecord>(
    `SELECT *
     FROM projects
     WHERE organization_id = $1
     ORDER BY created_at DESC`,
    [organizationId]
  );

  return result.rows;
}

export async function findProjectById(
  projectId: string,
  organizationId: string
): Promise<ProjectRecord | null> {
  const result = await pool.query<ProjectRecord>(
    `SELECT *
     FROM projects
     WHERE id = $1 AND organization_id = $2
     LIMIT 1`,
    [projectId, organizationId]
  );

  return result.rows[0] ?? null;
}

export async function updateProject(
  projectId: string,
  organizationId: string,
  input: {
    name?: string;
    description?: string | null;
    status?: ProjectRecord["status"];
    startDate?: string | null;
    dueDate?: string | null;
  }
): Promise<ProjectRecord | null> {
  const result = await pool.query<ProjectRecord>(
    `UPDATE projects
     SET
       name = COALESCE($3, name),
       description = CASE WHEN $4::boolean THEN $5 ELSE description END,
       status = COALESCE($6, status),
       start_date = CASE WHEN $7::boolean THEN $8::date ELSE start_date END,
       due_date = CASE WHEN $9::boolean THEN $10::date ELSE due_date END,
       updated_at = NOW()
     WHERE id = $1 AND organization_id = $2
     RETURNING *`,
    [
      projectId,
      organizationId,
      input.name?.trim() || null,
      input.description !== undefined,
      input.description?.trim() || null,
      input.status || null,
      input.startDate !== undefined,
      input.startDate || null,
      input.dueDate !== undefined,
      input.dueDate || null,
    ]
  );

  return result.rows[0] ?? null;
}

export async function deleteProject(
  projectId: string,
  organizationId: string
): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM projects
     WHERE id = $1 AND organization_id = $2`,
    [projectId, organizationId]
  );

  return (result.rowCount ?? 0) > 0;
}
