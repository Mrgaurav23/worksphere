import { pool } from "../config/db.js";

export interface CreateTeamInput {
  organizationId: string;
  name: string;
  description?: string;
  createdBy: string;
}

export async function createTeam(input: CreateTeamInput) {
  const result = await pool.query(
    `INSERT INTO teams (
       organization_id,
       name,
       description,
       created_by
     )
     VALUES ($1, $2, $3, $4)
     RETURNING id, organization_id, name,
       description, created_by, created_at`,
    [
      input.organizationId,
      input.name,
      input.description ?? null,
      input.createdBy,
    ]
  );

  return result.rows[0];
}

export async function findTeamsByOrganizationId(
  organizationId: string
) {
  const result = await pool.query(
    `SELECT
       t.id,
       t.organization_id,
       t.name,
       t.description,
       t.created_by,
       t.created_at,
       COUNT(tm.id)::INT AS member_count
     FROM teams t
     LEFT JOIN team_memberships tm
       ON tm.team_id = t.id
     WHERE t.organization_id = $1
     GROUP BY t.id
     ORDER BY t.created_at DESC`,
    [organizationId]
  );

  return result.rows;
}

export async function findOrganizationMembership(
  organizationId: string,
  userId: string
) {
  const result = await pool.query(
    `SELECT role, status
     FROM memberships
     WHERE organization_id = $1
       AND user_id = $2
       AND status = 'ACTIVE'
     LIMIT 1`,
    [organizationId, userId]
  );

  return result.rows[0] ?? null;
}

export async function findTeamById(
  teamId: string,
  organizationId: string
) {
  const result = await pool.query(
    `SELECT id, organization_id, name
     FROM teams
     WHERE id = $1
       AND organization_id = $2
     LIMIT 1`,
    [teamId, organizationId]
  );

  return result.rows[0] ?? null;
}

export async function addTeamMember(input: {
  teamId: string;
  organizationId: string;
  userId: string;
  addedBy: string;
}) {
  const result = await pool.query(
    `INSERT INTO team_memberships (
       team_id,
       organization_id,
       user_id,
       added_by
     )
     SELECT $1, $2, m.user_id, $4
     FROM memberships m
     WHERE m.organization_id = $2
       AND m.user_id = $3
       AND m.status = 'ACTIVE'
     RETURNING id, team_id, organization_id,
       user_id, added_by, joined_at`,
    [
      input.teamId,
      input.organizationId,
      input.userId,
      input.addedBy,
    ]
  );

  return result.rows[0] ?? null;
}

export async function findTeamMembers(
  teamId: string,
  organizationId: string
) {
  const result = await pool.query(
    `SELECT
       u.id,
       u.name,
       u.email,
       tm.joined_at
     FROM team_memberships tm
     INNER JOIN users u
       ON u.id = tm.user_id
     WHERE tm.team_id = $1
       AND tm.organization_id = $2
     ORDER BY tm.joined_at ASC`,
    [teamId, organizationId]
  );

  return result.rows;
}

export async function removeTeamMember(input: {
  teamId: string;
  organizationId: string;
  userId: string;
}) {
  const result = await pool.query(
    `DELETE FROM team_memberships
     WHERE team_id = $1
       AND organization_id = $2
       AND user_id = $3
     RETURNING id`,
    [
      input.teamId,
      input.organizationId,
      input.userId,
    ]
  );

  return result.rowCount === 1;
}


export interface UpdateTeamInput {
  teamId: string;
  organizationId: string;
  name: string;
  description: string | null;
}

export async function updateTeam(input: UpdateTeamInput) {
  const result = await pool.query(
    `UPDATE teams
     SET
       name = $3,
       description = $4,
       updated_at = NOW()
     WHERE id = $1
       AND organization_id = $2
     RETURNING
       id,
       organization_id,
       name,
       description,
       created_by,
       created_at,
       updated_at`,
    [
      input.teamId,
      input.organizationId,
      input.name,
      input.description,
    ]
  );

  return result.rows[0] ?? null;
}

export async function deleteTeam(
  teamId: string,
  organizationId: string
) {
  const result = await pool.query(
    `DELETE FROM teams
     WHERE id = $1
       AND organization_id = $2
     RETURNING id`,
    [teamId, organizationId]
  );

  return result.rowCount === 1;
}
