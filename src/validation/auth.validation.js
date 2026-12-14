import { z } from "zod";

export const registerSchema = z.object({
  body: z.object({
    fullName: z
      .string()
      .min(2, "Full name must be at least 2 characters")
      .max(50, "Full name cannot exceed 50 characters")
      .trim(),

    email: z
      .string()
      .email("Please enter a valid email")
      .trim()
      .toLowerCase(),

    password: z
      .string()
      .min(6, "Password must be at least 6 characters"),
  }),

  params: z.object({}),
  query: z.object({}),
});


export const loginSchema = z.object({
  body: z.object({
    email: z
      .string()
      .email("Please enter a valid email")
      .trim()
      .toLowerCase(),

    password: z
      .string()
      .min(1, "Password is required"),
  }),

  params: z.object({}),
  query: z.object({}),
});


export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z
      .string()
      .email("Please enter a valid email")
      .trim()
      .toLowerCase(),
  }),

  params: z.object({}),
  query: z.object({}),
});


export const resetPasswordSchema = z.object({
  body: z.object({
    password: z
      .string()
      .min(6, "Password must be at least 6 characters"),
  }),

  params: z.object({
    token: z
      .string()
      .min(1, "Reset token is required"),
  }),

  query: z.object({}),
});


export const verifyEmailSchema = z.object({
  body: z.object({}),

  params: z.object({
    token: z
      .string()
      .min(1, "Verification token is required"),
  }),

  query: z.object({}),
});