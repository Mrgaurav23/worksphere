import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { pool } from "../config/db.js";

async function runMigrations() {
  const client = await pool.connect();

  const result = await client.query(`
  SELECT
    current_database() AS database_name,
    current_user AS database_user,
    current_setting('search_path') AS search_path,
    to_regclass('public.users') AS users_table,
    to_regclass('public.schema_migrations') AS migration_table
`);

console.log("ACTUAL MIGRATION CONNECTION:", result.rows[0]);

  try {
    // Ensure migration tracking table exists
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(100) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    const migrationsDir = path.join(
      process.cwd(),
      "database",
      "migrations"
    );

    const files = (await readdir(migrationsDir))
      .filter((file) => /^\d{3}_.+\.sql$/.test(file))
      .sort();

    for (const file of files) {
      const match = file.match(/^(\d{3})_(.+)\.sql$/);

      if (!match) continue;

      const version = match[1];
      const name = match[2].replace(/\.sql$/, "");

      const existing = await client.query(
        "SELECT version FROM schema_migrations WHERE version = $1",
        [version]
      );

      if (existing.rowCount && existing.rowCount > 0) {
        console.log(`Skipping ${file} - already applied`);
        continue;
      }

      const sql = await readFile(
        path.join(migrationsDir, file),
        "utf8"
      );

      try {
        await client.query("BEGIN");

        await client.query(sql);

        await client.query(
          `INSERT INTO schema_migrations (version, name)
           VALUES ($1, $2)`,
          [version, name]
        );

        await client.query("COMMIT");

        console.log(`Applied: ${file}`);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }

    console.log("Database migrations completed!");
  } catch (error) {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations();
