// FILE 3: Check the data the user sends (validation)
// Zod checks the shape of the data BEFORE we touch the database.
import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must have at least 2 characters"),
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(6, "Password must have at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

// TypeScript types made from the schemas
export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
