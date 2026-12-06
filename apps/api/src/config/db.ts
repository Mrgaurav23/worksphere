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
    current_user AS database_role,
    current_schema() AS current_schema,
    current_setting('search_path') AS search_path,
    to_regclass('public.users') AS users_table,
    to_regclass('public.schema_migrations') AS migration_table
`)
.then(result => {
  console.log("PRODUCTION DB CHECK:", result.rows[0]);
})
.catch(error => {
  console.error("PRODUCTION DB CHECK FAILED:", error.message);
});