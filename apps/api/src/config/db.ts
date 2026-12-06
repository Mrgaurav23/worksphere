import "dotenv/config";
import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing in .env file");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on("error", (error) => {
  console.error("Unexpected database error:", error);
});

pool.query(`
  SELECT
    current_database() AS db,
    current_user AS role,
    current_schema() AS schema,
    current_setting('search_path') AS search_path,
    to_regclass('users') AS unqualified_users,
    to_regclass('public.users') AS public_users
`)
.then(result => {
  console.log("DB DIAGNOSTIC:", result.rows[0]);
})
.catch(error => {
  console.error("DB DIAGNOSTIC ERROR:", error.message);
});