import type { NextFunction, Request, Response } from "express";
import { config } from "../config/app";
import { sendSuccess } from "../utils/response";
import { formatTimestamp, formatUptime } from "../utils/dayjs";
import { logger } from "../helpers/logger";

/**
 * Build base health object
 */
const getBaseHealth = () => ({
  status: "healthy",
  timestamp: formatTimestamp(),
  uptime: formatUptime(process.uptime()),
  environment: config.nodeEnv,
  version: config.version,
});

/**
 * Basic Health Check Handler
 */
export const basicHealth = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const health = getBaseHealth();
    sendSuccess(res, "Service is healthy", health);
  } catch (error) {
    logger.error("Health check failed", { error });
    next(error);
  }
};
