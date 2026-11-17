import { Router } from "express";
import { authenticate } from "../middleware/authenticate.ts";
import { validate } from "../middleware/validate.ts";
import { create, getById, list, remove, update } from "./media.controller.ts";
import {
  createMediaSchema,
  listMediaQuerySchema,
  updateMediaSchema,
} from "./media.schema.ts";

export const mediaRouter = Router();

mediaRouter.use(authenticate);

mediaRouter.get("/", validate({ query: listMediaQuerySchema }), list);
mediaRouter.post("/", validate({ body: createMediaSchema }), create);
mediaRouter.get("/:id", getById);
mediaRouter.patch("/:id", validate({ body: updateMediaSchema }), update);
mediaRouter.delete("/:id", remove);
