import cors from "cors";
import { Request, Response, NextFunction } from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { env } from "../config/env";
import { unauthorized } from "../utils/errors";

export const securityHeaders = helmet();

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (!origin || env.ALLOWED_ORIGINS_LIST.length === 0 || env.ALLOWED_ORIGINS_LIST.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error("CORS origin denied"));
  }
});

export const apiRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: env.NODE_ENV === "test" ? 1000 : 120,
  standardHeaders: true,
  legacyHeaders: false
});

export const verifyVapiServerSecret = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (!env.VAPI_SERVER_SECRET) {
    next();
    return;
  }

  const header = req.header("x-vapi-secret") ?? req.header("authorization")?.replace(/^Bearer\s+/i, "");
  if (header !== env.VAPI_SERVER_SECRET) {
    next(unauthorized("Invalid Vapi server secret"));
    return;
  }

  next();
};
