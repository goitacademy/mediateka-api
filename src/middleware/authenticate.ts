import type { NextFunction, Request, Response } from "express";
import createError from "http-errors";
import type { AuthUser } from "../auth/auth.service.ts";
import { findUserBySessionToken } from "../auth/auth.service.ts";

export const SESSION_COOKIE = "session";

export function readSessionToken(req: Request): string | undefined {
  const value: unknown = req.cookies[SESSION_COOKIE];
  return typeof value === "string" && value !== "" ? value : undefined;
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const token = readSessionToken(req);
  const user = token === undefined ? null : await findUserBySessionToken(token);
  if (user === null) {
    throw createError(401, "Unauthorized");
  }
  res.locals["user"] = user;
  next();
}

export function getAuthUser(res: Response): AuthUser {
  const user: unknown = res.locals["user"];
  if (
    typeof user === "object" &&
    user !== null &&
    "id" in user &&
    typeof user.id === "number" &&
    "email" in user &&
    typeof user.email === "string"
  ) {
    return { id: user.id, email: user.email };
  }
  throw createError(401, "Unauthorized");
}
