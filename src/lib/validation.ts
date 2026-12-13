import { z } from "zod";

const normalizedEmail = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .max(254, "Email address is too long.")
  .transform((email) => email.toLowerCase());

export const signInSchema = z.object({
  email: normalizedEmail,
  password: z
    .string()
    .min(1, "Enter your password.")
    .refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      "Password must be 72 bytes or fewer.",
    ),
});

export const signUpSchema = z.object({
  name: z.string().trim().max(60, "Name must be 60 characters or fewer."),
  email: normalizedEmail,
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      "Password must be 72 bytes or fewer.",
    ),
});

export const listNameSchema = z
  .string()
  .trim()
  .min(1, "Give your list a name.")
  .max(60, "List names must be 60 characters or fewer.");

export const itemTitleSchema = z
  .string()
  .trim()
  .min(1, "Write something to remember.")
  .max(200, "Items must be 200 characters or fewer.");

export const recordIdSchema = z.string().min(1).max(64);
