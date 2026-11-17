import { z } from "zod";

const emailSchema = z.email().toLowerCase();

export const registerSchema = z.object({
  email: emailSchema,
  password: z.string().min(8),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
