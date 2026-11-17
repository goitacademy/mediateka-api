import type { NextFunction, Request, Response } from "express";
import { isHttpError } from "http-errors";
import { ZodError, z } from "zod";

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof ZodError) {
    const issue = err.issues[0];
    const path = issue?.path.join(".") ?? "";
    const text = issue?.message ?? "Invalid request";
    res.status(400).json({
      message: path === "" ? text : `${path}: ${text}`,
      errors: z.flattenError(err).fieldErrors,
    });
    return;
  }

  if (isHttpError(err)) {
    res.status(err.status).json({
      message: err.expose ? err.message : "Internal server error",
    });
    return;
  }

  res.err = err instanceof Error ? err : new Error(String(err));
  res.status(500).json({ message: "Internal server error" });
}
