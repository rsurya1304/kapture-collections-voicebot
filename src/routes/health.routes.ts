import { Router } from "express";
import { isDatabaseConfigured } from "../config/database";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  res.json({
    status: "ok",
    service: "kapture-collections-voicebot",
    timestamp: new Date().toISOString(),
    database_configured: isDatabaseConfigured()
  });
});
