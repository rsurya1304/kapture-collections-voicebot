import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { isAppError } from "../utils/errors";
import { logger } from "../utils/logger";

export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (error instanceof ZodError) {
    res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details: error.flatten()
      }
    });
    return;
  }

  if (isAppError(error)) {
    logger.warn("app_error", {
      path: req.path,
      method: req.method,
      status: error.statusCode,
      code: error.code,
      message: error.message
    });
    res.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message
      }
    });
    return;
  }

  logger.error("unhandled_error", {
    path: req.path,
    method: req.method,
    message: error instanceof Error ? error.message : "Unknown error"
  });
  res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred."
    }
  });
};
