import type { CookieOptions, Request, Response } from "express";
import { env } from "../config/env.ts";
import {
  SESSION_COOKIE,
  getAuthUser,
  readSessionToken,
} from "../middleware/authenticate.ts";
import type { LoginInput, RegisterInput } from "./auth.schema.ts";
import * as authService from "./auth.service.ts";

const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  secure: env.NODE_ENV === "production",
};

function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE, token, {
    ...cookieOptions,
    maxAge: authService.SESSION_TTL_MS,
  });
}

export async function register(
  req: Request<Record<string, string>, unknown, RegisterInput>,
  res: Response,
): Promise<void> {
  const { user, token } = await authService.register(req.body);
  setSessionCookie(res, token);
  res.status(201).json(user);
}

export async function login(
  req: Request<Record<string, string>, unknown, LoginInput>,
  res: Response,
): Promise<void> {
  const { user, token } = await authService.login(req.body);
  setSessionCookie(res, token);
  res.json(user);
}

export async function logout(req: Request, res: Response): Promise<void> {
  const token = readSessionToken(req);
  if (token !== undefined) {
    await authService.logout(token);
  }
  res.clearCookie(SESSION_COOKIE, cookieOptions);
  res.status(204).end();
}

export function me(_req: Request, res: Response): void {
  res.json(getAuthUser(res));
}
