import mysql from "mysql2/promise";
import { env } from "./env";

let pool: mysql.Pool | undefined;

export const isDatabaseConfigured = (): boolean => {
  return Boolean(
    env.DATABASE_URL ||
      (env.MYSQL_HOST && env.MYSQL_DATABASE && env.MYSQL_USER && env.MYSQL_PASSWORD)
  );
};

export const getPool = (): mysql.Pool => {
  if (!isDatabaseConfigured()) {
    throw new Error("MySQL is not configured. Set DATABASE_URL or MYSQL_* environment variables.");
  }

  if (!pool) {
    pool = env.DATABASE_URL
      ? mysql.createPool(env.DATABASE_URL)
      : mysql.createPool({
          host: env.MYSQL_HOST,
          port: env.MYSQL_PORT,
          database: env.MYSQL_DATABASE,
          user: env.MYSQL_USER,
          password: env.MYSQL_PASSWORD,
          waitForConnections: true,
          connectionLimit: 10,
          namedPlaceholders: true
        });
  }

  return pool;
};

export const closePool = async (): Promise<void> => {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
};
