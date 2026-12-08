import { pool } from "../config/db.js";

export interface CreateOrganizationInput {
  name: string;
  slug: string;
  createdBy: string;
}

export async function createOrganizationWithOwner(
  input: CreateOrganizationInput
) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Step 1: Create organization
    const organizationResult = await client.query(
      `INSERT INTO organizations (name, slug, created_by)
       VALUES ($1, $2, $3)
       RETURNING id, name, slug, created_by, created_at`,
      [input.name, input.slug, input.createdBy]
    );

    const organization = organizationResult.rows[0];

    // Step 2: Add creator as organization owner
    await client.query(
      `INSERT INTO memberships (organization_id, user_id, role)
       VALUES ($1, $2, 'OWNER')`,
      [organization.id, input.createdBy]
    );

    await client.query("COMMIT");

    return organization;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}


export async function findOrganizationsByUserId(userId: string) {
  const result = await pool.query(
    `SELECT
       o.id,
       o.name,
       o.slug,
       m.role,
       m.status,
       m.joined_at
     FROM memberships m
     INNER JOIN organizations o
       ON o.id = m.organization_id
     WHERE m.user_id = $1
       AND m.status = 'ACTIVE'
     ORDER BY o.created_at ASC`,
    [userId]
  );

  return result.rows;
}

export async function findOrganizationMembers(
  organizationId: string
) {
  const result = await pool.query(
    `SELECT
       u.id,
       u.name,
       u.email,
       m.role,
       m.joined_at
     FROM memberships m
     INNER JOIN users u
       ON u.id = m.user_id
     WHERE m.organization_id = $1
       AND m.status = 'ACTIVE'
     ORDER BY m.joined_at ASC`,
    [organizationId]
  );

  return result.rows;
}

export async function findOrganizationById(organizationId: string) {
  const result = await pool.query(
    `SELECT id, name, slug
     FROM organizations
     WHERE id = $1
     LIMIT 1`,
    [organizationId]
  );

  return result.rows[0] ?? null;
}


export async function findOrganizationInviterById(userId: string) {
  const result = await pool.query(
    `SELECT id, name, email
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [userId]
  );

  return result.rows[0] ?? null;
}
