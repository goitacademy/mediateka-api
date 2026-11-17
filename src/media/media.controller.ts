import type { Request, Response } from "express";
import createError from "http-errors";
import { getAuthUser } from "../middleware/authenticate.ts";
import type { CreateMediaInput, UpdateMediaInput } from "./media.schema.ts";
import { listMediaQuerySchema, mediaIdSchema } from "./media.schema.ts";
import * as mediaService from "./media.service.ts";

function readId(req: Request): number {
  const result = mediaIdSchema.safeParse(req.params["id"]);
  if (!result.success) {
    throw createError(404, mediaService.MEDIA_NOT_FOUND);
  }
  return result.data;
}

export async function list(_req: Request, res: Response): Promise<void> {
  const user = getAuthUser(res);
  const query = listMediaQuerySchema.parse(res.locals["query"]);
  const page = await mediaService.list(user.id, {
    status: query.status,
    page: query.page,
    perPage: query.perPage,
  });
  res.json(page);
}

export async function getById(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(res);
  res.json(await mediaService.getById(user.id, readId(req)));
}

export async function create(
  req: Request<Record<string, string>, unknown, CreateMediaInput>,
  res: Response,
): Promise<void> {
  const user = getAuthUser(res);
  const item = await mediaService.create(user.id, req.body);
  res.status(201).json(item);
}

export async function update(
  req: Request<Record<string, string>, unknown, UpdateMediaInput>,
  res: Response,
): Promise<void> {
  const user = getAuthUser(res);
  res.json(await mediaService.update(user.id, readId(req), req.body));
}

export async function remove(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(res);
  await mediaService.remove(user.id, readId(req));
  res.status(204).end();
}
