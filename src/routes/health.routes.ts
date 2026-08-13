import { Router } from "express";
import { checkDatabaseConnection, isDatabaseConfigured } from "../config/database";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res, next) => {
  try {
    const databaseConfigured = isDatabaseConfigured();
    const databaseConnected = databaseConfigured ? await checkDatabaseConnection() : false;
  res.json({
    status: "ok",
    service: "kapture-collections-voicebot",
    timestamp: new Date().toISOString(),
      database_configured: databaseConfigured,
      database_connected: databaseConnected
  });
  } catch (error) {
    next(error);
  }
});
