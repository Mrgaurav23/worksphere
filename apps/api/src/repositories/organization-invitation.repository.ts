import { pool } from "../config/db.js";

export interface CreateInvitationInput {
  organizationId: string;
  email: string;
  role: string;
  tokenHash: string;
  invitedBy: string;
  expiresAt: Date;
}

export interface InvitationActionInput {
  tokenHash: string;
  userId: string;
}



// Create organization invitation
export async function createInvitation(input: CreateInvitationInput) {
  const result = await pool.query(
    `INSERT INTO organization_invitations (
       organization_id, email, role, token_hash, invited_by, expires_at
     )
     VALUES ($1, LOWER($2), $3, $4, $5, $6)
     RETURNING
       id, organization_id, email, role, status,
       invited_by, expires_at, created_at`,
    [
      input.organizationId,
      input.email,
      input.role,
      input.tokenHash,
      input.invitedBy,
      input.expiresAt,
    ]
  );

  return result.rows[0];
}

// Check whether the email is already an active organization member
export async function findActiveOrganizationMemberByEmail(
  organizationId: string,
  email: string
) {
  const result = await pool.query(
    `SELECT u.id, u.name, u.email, m.role
     FROM memberships m
     INNER JOIN users u ON u.id = m.user_id
     WHERE m.organization_id = $1
       AND LOWER(u.email) = LOWER($2)
       AND m.status = 'ACTIVE'
     LIMIT 1`,
    [organizationId, email]
  );

  return result.rows[0] ?? null;
}

// Expire old pending invitation before checking for duplicates
export async function findPendingInvitation(
  organizationId: string,
  email: string
) {
  await pool.query(
    `UPDATE organization_invitations
     SET status = 'EXPIRED', updated_at = NOW()
     WHERE organization_id = $1
       AND LOWER(email) = LOWER($2)
       AND status = 'PENDING'
       AND expires_at <= NOW()`,
    [organizationId, email]
  );

  const result = await pool.query(
    `SELECT id, email, status, expires_at
     FROM organization_invitations
     WHERE organization_id = $1
       AND LOWER(email) = LOWER($2)
       AND status = 'PENDING'
       AND expires_at > NOW()
     LIMIT 1`,
    [organizationId, email]
  );

  return result.rows[0] ?? null;
}

// Find invitation using token hash
export async function findInvitationByTokenHash(tokenHash: string) {
  const result = await pool.query(
    `SELECT
       id, organization_id, email, role, token_hash,
       status, invited_by, expires_at, accepted_at, created_at
     FROM organization_invitations
     WHERE token_hash = $1
     LIMIT 1`,
    [tokenHash]
  );

  return result.rows[0] ?? null;
}

// Get organization invitations
export async function findOrganizationInvitations(
  organizationId: string
) {
  const result = await pool.query(
    `SELECT
       oi.id,
       oi.organization_id,
       oi.email,
       oi.role,
       CASE
         WHEN oi.status = 'PENDING' AND oi.expires_at <= NOW()
         THEN 'EXPIRED'
         ELSE oi.status
       END AS status,
       oi.invited_by,
       u.name AS invited_by_name,
       oi.expires_at,
       oi.accepted_at,
       oi.created_at
     FROM organization_invitations oi
     INNER JOIN users u ON u.id = oi.invited_by
     WHERE oi.organization_id = $1
     ORDER BY oi.created_at DESC`,
    [organizationId]
  );

  return result.rows;
}

// Accept invitation and create membership atomically
export async function acceptInvitationTransaction(input: {
  invitationId: string;
  userId: string;
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const invitationResult = await client.query(
      `SELECT id, organization_id, email, role, status, expires_at
       FROM organization_invitations
       WHERE id = $1
       FOR UPDATE`,
      [input.invitationId]
    );

    const invitation = invitationResult.rows[0];

    if (!invitation) {
      throw new Error("INVITATION_NOT_FOUND");
    }

    if (invitation.status !== "PENDING") {
      throw new Error("INVITATION_NOT_PENDING");
    }

    if (new Date(invitation.expires_at) <= new Date()) {
      await client.query(
        `UPDATE organization_invitations
         SET status = 'EXPIRED', updated_at = NOW()
         WHERE id = $1`,
        [input.invitationId]
      );

      await client.query("COMMIT");
      return { expired: true };
    }

    const userResult = await client.query(
      `SELECT id
       FROM users
       WHERE id = $1
         AND LOWER(email) = LOWER($2)
       LIMIT 1`,
      [input.userId, invitation.email]
    );

    if (userResult.rowCount !== 1) {
      throw new Error("INVITATION_EMAIL_MISMATCH");
    }

    await client.query(
      `INSERT INTO memberships (organization_id, user_id, role)
       VALUES ($1, $2, $3)`,
      [invitation.organization_id, input.userId, invitation.role]
    );

    await client.query(
      `UPDATE organization_invitations
       SET status = 'ACCEPTED',
           accepted_at = NOW(),
           updated_at = NOW()
       WHERE id = $1`,
      [input.invitationId]
    );

    await client.query("COMMIT");

    return { success: true };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// Reject invitation only if it belongs to the logged-in user's email
export async function rejectInvitationTransaction(
  input: InvitationActionInput
) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `SELECT id, email, status, expires_at
       FROM organization_invitations
       WHERE token_hash = $1
       FOR UPDATE`,
      [input.tokenHash]
    );

    const invitation = result.rows[0];

    if (!invitation) {
      throw new Error("INVITATION_NOT_FOUND");
    }

    if (invitation.status !== "PENDING") {
      throw new Error("INVITATION_NOT_PENDING");
    }

    const userResult = await client.query(
      `SELECT id
       FROM users
       WHERE id = $1
         AND LOWER(email) = LOWER($2)
       LIMIT 1`,
      [input.userId, invitation.email]
    );

    if (userResult.rowCount !== 1) {
      throw new Error("INVITATION_EMAIL_MISMATCH");
    }

    if (new Date(invitation.expires_at) <= new Date()) {
      await client.query(
        `UPDATE organization_invitations
         SET status = 'EXPIRED', updated_at = NOW()
         WHERE id = $1`,
        [invitation.id]
      );

      await client.query("COMMIT");
      return { expired: true };
    }

    await client.query(
      `UPDATE organization_invitations
       SET status = 'REJECTED', updated_at = NOW()
       WHERE id = $1`,
      [invitation.id]
    );

    await client.query("COMMIT");

    return { success: true };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// Cancel a pending invitation from its organization
export async function cancelOrganizationInvitation(
  organizationId: string,
  invitationId: string
) {
  const result = await pool.query(
    `UPDATE organization_invitations
     SET status = 'REJECTED', updated_at = NOW()
     WHERE id = $1
       AND organization_id = $2
       AND status = 'PENDING'
     RETURNING id, status`,
    [invitationId, organizationId]
  );

  return result.rows[0] ?? null;
}

// Resend invitation by replacing the old token and expiry
export async function resendOrganizationInvitation(input: {
  organizationId: string;
  invitationId: string;
  tokenHash: string;
  expiresAt: Date;
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const invitationResult = await client.query(
      `SELECT id, status, expires_at
       FROM organization_invitations
       WHERE id = $1 AND organization_id = $2
       FOR UPDATE`,
      [input.invitationId, input.organizationId]
    );

    const invitation = invitationResult.rows[0];

    if (!invitation) {
      throw new Error("INVITATION_NOT_FOUND");
    }

    if (
      invitation.status !== "PENDING" &&
      invitation.status !== "EXPIRED"
    ) {
      throw new Error("INVITATION_CANNOT_BE_RESENT");
    }

    const result = await client.query(
      `UPDATE organization_invitations
       SET token_hash = $3,
           status = 'PENDING',
           expires_at = $4,
           updated_at = NOW()
       WHERE id = $1 AND organization_id = $2
       RETURNING
         id, organization_id, email, role,
         status, expires_at, created_at`,
      [
        input.invitationId,
        input.organizationId,
        input.tokenHash,
        input.expiresAt,
      ]
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

