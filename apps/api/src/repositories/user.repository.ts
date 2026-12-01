import { pool } from "../config/db.js";
import type { QueryResultRow } from "pg";

export interface UserRecord extends QueryResultRow {
  id: string;
  name: string;
  email: string;
  platform_role: "USER" | "SUPER_ADMIN";
  email_verified_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
}

// Create a new user
export async function createUser(
  input: CreateUserInput
): Promise<UserRecord> {
  const result = await pool.query<UserRecord>(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING
       id, name, email, platform_role,
       email_verified_at, created_at, updated_at`,
    [
      input.name.trim(),
      input.email.trim().toLowerCase(),
      input.passwordHash,
    ]
  );

  return result.rows[0];
}

// Find user using email
export async function findUserByEmail(
  email: string
): Promise<UserRecord | null> {
  const result = await pool.query<UserRecord>(
    `SELECT
       id, name, email, platform_role,
       email_verified_at, created_at, updated_at
     FROM users
     WHERE LOWER(email) = LOWER($1)
     LIMIT 1`,
    [email.trim()]
  );

  return result.rows[0] ?? null;
}

// Find user using ID
export async function findUserById(
  id: string
): Promise<UserRecord | null> {
  const result = await pool.query<UserRecord>(
    `SELECT
       id, name, email, platform_role,
       email_verified_at, created_at, updated_at
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [id]
  );

  return result.rows[0] ?? null;
}


interface AuthUserRecord extends UserRecord {
  password_hash: string;
}

export async function findUserByEmailForAuth(
  email: string
): Promise<AuthUserRecord | null> {
  const result = await pool.query<AuthUserRecord>(
    `SELECT
       id,
       name,
       email,
       password_hash,
       platform_role,
       email_verified_at,
       created_at,
       updated_at
     FROM users
     WHERE LOWER(email) = LOWER($1)
     LIMIT 1`,
    [email.trim()]
  );

  return result.rows[0] ?? null;
}
