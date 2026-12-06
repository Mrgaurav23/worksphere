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
    current_database() AS database_name,
    current_user AS database_user,
    to_regclass('public.users') AS users_table
`)
.then((result) => {
  console.log("Production database check:", result.rows[0]);
})
.catch((error) => {
  console.error("Production database check failed:", error.message);
});
