import { pool } from "../config/db.js";

interface CreateSessionInput {
  userId: string;
  refreshTokenHash: string;
  expiresAt: Date;
}

export async function createSession(input: CreateSessionInput) {
  const result = await pool.query(
    `INSERT INTO sessions (
      user_id,
      refresh_token_hash,
      expires_at
    )
    VALUES ($1, $2, $3)
    RETURNING id, user_id, expires_at, created_at`,
    [
      input.userId,
      input.refreshTokenHash,
      input.expiresAt,
    ]
  );

  return result.rows[0];
}


export async function findActiveSessionByTokenHash(
  refreshTokenHash: string
) {
  const result = await pool.query(
    `SELECT id, user_id, expires_at
     FROM sessions
     WHERE refresh_token_hash = $1
       AND revoked_at IS NULL
       AND expires_at > NOW()
     LIMIT 1`,
    [refreshTokenHash]
  );

  return result.rows[0] ?? null;
}


export async function updateSessionToken(
  sessionId: string,
  refreshTokenHash: string,
  expiresAt: Date
) {
  const result = await pool.query(
    `UPDATE sessions
     SET refresh_token_hash = $2,
         expires_at = $3
     WHERE id = $1
       AND revoked_at IS NULL
     RETURNING id`,
    [sessionId, refreshTokenHash, expiresAt]
  );

  return result.rowCount === 1;
}

export async function rotateSessionToken(input: {
  oldTokenHash: string;
  newTokenHash: string;
  expiresAt: Date;
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const sessionResult = await client.query(
      `SELECT id, user_id
       FROM sessions
       WHERE refresh_token_hash = $1
         AND revoked_at IS NULL
         AND expires_at > NOW()
       FOR UPDATE`,
      [input.oldTokenHash]
    );

    const session = sessionResult.rows[0];

    if (!session) {
      await client.query("ROLLBACK");
      return null;
    }

    await client.query(
      `UPDATE sessions
       SET refresh_token_hash = $1,
           expires_at = $2
       WHERE id = $3`,
      [input.newTokenHash, input.expiresAt, session.id]
    );

    await client.query("COMMIT");

    return {
      sessionId: session.id,
      userId: session.user_id,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function revokeSessionByTokenHash(
  refreshTokenHash: string
): Promise<boolean> {
  const result = await pool.query(
    `UPDATE sessions
     SET revoked_at = NOW()
     WHERE refresh_token_hash = $1
       AND revoked_at IS NULL
     RETURNING id`,
    [refreshTokenHash]
  );

  return result.rowCount === 1;
}