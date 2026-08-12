import express from "express";
import { services } from "./services";
import { errorHandler } from "./middleware/errorHandler";
import { requestLogger } from "./middleware/requestLogger";
import { apiRateLimit, corsMiddleware, securityHeaders } from "./middleware/security";
import { healthRouter } from "./routes/health.routes";
import { toolRouter } from "./routes/tool.routes";
import { vapiRouter } from "./routes/vapi.routes";

export const createApp = (): express.Express => {
  const app = express();

  app.set("trust proxy", 1);
  app.use(securityHeaders);
  app.use(corsMiddleware);
  app.use(express.json({ limit: "1mb" }));
  app.use(requestLogger);
  app.use(apiRateLimit);

  app.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "kapture-collections-voicebot",
      timestamp: new Date().toISOString()
    });
  });

  app.use("/api/v1/health", healthRouter);
  app.use("/api/v1/tools", toolRouter);
  app.use("/api/v1/vapi", vapiRouter);

  app.get("/api/v1/demo/customer", async (_req, res, next) => {
    try {
      const customer = await services.customers.getDemoCustomer();
      res.json({
        customer,
        authentication_hint: "Use demo verification value 0426. No real PII or credentials are used.",
        debt_information: "Hidden until backend authentication succeeds."
      });
    } catch (error) {
      next(error);
    }
  });

  app.use(errorHandler);

  return app;
};
