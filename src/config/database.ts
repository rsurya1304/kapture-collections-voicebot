import mysql from "mysql2/promise";
import { URL } from "node:url";
import { env } from "./env";

let pool: mysql.Pool | undefined;

export const isDatabaseConfigured = (): boolean => {
  return Boolean(
    env.DATABASE_URL ||
      (env.MYSQL_HOST && env.MYSQL_DATABASE && env.MYSQL_USER && env.MYSQL_PASSWORD)
  );
};

const shouldUseSsl = (databaseUrl?: string): boolean => {
  if (env.MYSQL_SSL) {
    return true;
  }
  if (!databaseUrl) {
    return false;
  }

  const parsed = new URL(databaseUrl);
  const sslMode = parsed.searchParams.get("ssl-mode")?.toLowerCase();
  const ssl = parsed.searchParams.get("ssl")?.toLowerCase();
  return sslMode === "required" || sslMode === "verify-full" || ssl === "true";
};

const sslOptions = (databaseUrl?: string): mysql.PoolOptions["ssl"] => {
  return shouldUseSsl(databaseUrl)
    ? { rejectUnauthorized: env.MYSQL_SSL_REJECT_UNAUTHORIZED }
    : undefined;
};

const poolOptionsFromUrl = (databaseUrl: string): mysql.PoolOptions => {
  const parsed = new URL(databaseUrl);
  return {
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: parsed.pathname.replace(/^\//, ""),
    waitForConnections: true,
    connectionLimit: 10,
    ssl: sslOptions(databaseUrl)
  };
};

export const getPool = (): mysql.Pool => {
  if (!isDatabaseConfigured()) {
    throw new Error("MySQL is not configured. Set DATABASE_URL or MYSQL_* environment variables.");
  }

  if (!pool) {
    pool = env.DATABASE_URL
      ? mysql.createPool(poolOptionsFromUrl(env.DATABASE_URL))
      : mysql.createPool({
          host: env.MYSQL_HOST,
          port: env.MYSQL_PORT,
          database: env.MYSQL_DATABASE,
          user: env.MYSQL_USER,
          password: env.MYSQL_PASSWORD,
          waitForConnections: true,
          connectionLimit: 10,
          namedPlaceholders: true,
          ssl: sslOptions()
        });
  }

  return pool;
};

export const checkDatabaseConnection = async (): Promise<boolean> => {
  if (!isDatabaseConfigured()) {
    return false;
  }
  await getPool().query("SELECT 1");
  return true;
};

export const closePool = async (): Promise<void> => {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
};
