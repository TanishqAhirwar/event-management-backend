import { z } from "zod";
import {
  objectIdSchema,
  paginationSchema,
} from "./common.validation.js";


export const getAllEventsSchema = z.object({
  body: z.object({}),

  params: z.object({}),

  query: paginationSchema,
});


export const getEventByIdSchema = z.object({
  body: z.object({}),

  params: z.object({
    id: objectIdSchema,
  }),

  query: z.object({}),
});


export const searchEventsSchema = z.object({
  body: z.object({}),

  params: z.object({}),

  query: paginationSchema.extend({
    keyword: z
      .string()
      .trim()
      .min(1, "Keyword is required"),
  }),
});


export const filterEventsSchema = z.object({
  body: z.object({}),

  params: z.object({}),

  query: paginationSchema.extend({
    category: z.string().trim().optional(),

    location: z.string().trim().optional(),

    date: z
      .string()
      .refine(
        (value) => !Number.isNaN(Date.parse(value)),
        "Invalid date"
      )
      .optional(),
  }),
});