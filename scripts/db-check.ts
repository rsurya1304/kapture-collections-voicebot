import { closePool, getPool, isDatabaseConfigured } from "../src/config/database";

const run = async (): Promise<void> => {
  if (!isDatabaseConfigured()) {
    throw new Error("MySQL is not configured. Set DATABASE_URL or MYSQL_* before running db:check.");
  }

  const pool = getPool();
  await pool.query("SELECT 1");

  const [rows] = await pool.query(
    `SELECT c.id AS customer_id, l.id AS loan_id
     FROM customers c
     JOIN loans l ON l.customer_id = c.id
     WHERE c.id = ? AND l.id = ?`,
    ["cust_demo_001", "loan_demo_001"]
  );

  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("Demo seed data was not found. Run npm run seed first.");
  }

  await closePool();
  console.log("MySQL connection and demo seed data verified.");
};

run().catch(async (error) => {
  await closePool();
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
