import createError from "http-errors";
import type { MediaStatusValue } from "./media.schema.ts";

export type CompletionState = {
  status: MediaStatusValue;
  rating: number | null;
  completedAt: Date | null;
};

export type CompletionChanges = {
  status?: MediaStatusValue;
  rating?: number;
};

export function applyCompletionRule(
  current: CompletionState | null,
  changes: CompletionChanges,
  now: Date,
): CompletionState {
  const status = changes.status ?? current?.status ?? "planned";

  if (status !== "completed") {
    if (changes.rating !== undefined) {
      throw createError(
        400,
        "rating: Rating is allowed only for completed items",
      );
    }
    return { status, rating: null, completedAt: null };
  }

  if (current?.status === "completed") {
    return {
      status,
      rating: changes.rating ?? current.rating,
      completedAt: current.completedAt,
    };
  }

  return { status, rating: changes.rating ?? null, completedAt: now };
}
