import { z } from "zod";
import { objectIdSchema } from "./common.validation.js";


export const adminUserIdSchema = z.object({
  body: z.object({}),

  params: z.object({
    userId: objectIdSchema,
  }),

  query: z.object({}),
});


export const updateUserRoleSchema = z.object({
  body: z.object({
    role: z.enum(["user", "organizer", "admin"]),
  }),

  params: z.object({
    id: objectIdSchema,
  }),

  query: z.object({}),
});