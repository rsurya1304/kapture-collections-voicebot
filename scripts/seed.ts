import fs from "node:fs/promises";
import path from "node:path";
import { getPool, isDatabaseConfigured, closePool } from "../src/config/database";

const run = async (): Promise<void> => {
  if (!isDatabaseConfigured()) {
    throw new Error("MySQL is not configured. Set DATABASE_URL or MYSQL_* before running seed.");
  }

  const pool = getPool();
  const schema = await fs.readFile(path.join(__dirname, "..", "database", "schema.sql"), "utf8");
  const seed = await fs.readFile(path.join(__dirname, "..", "database", "seed.sql"), "utf8");

  for (const statement of `${schema}\n${seed}`.split(/;\s*\n/).map((item) => item.trim()).filter(Boolean)) {
    await pool.query(statement);
  }

  await closePool();
  console.log("Database schema and demo seed data applied.");
};

run().catch(async (error) => {
  await closePool();
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
