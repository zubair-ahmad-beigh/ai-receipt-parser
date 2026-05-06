import type { NextFunction, Request, Response } from "express";

import { HttpError } from "../utils/HttpError";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  const httpErr = err instanceof HttpError ? err : null;
  const status = httpErr?.status ?? 500;
  const message = httpErr?.message ?? "Internal server error";
  const details = httpErr?.details;

  if (status >= 500) {
    // eslint-disable-next-line no-console
    console.error("[error]", err);
  }

  res.status(status).json({
    error: {
      message,
      ...(details ? { details } : {}),
    },
  });
}

