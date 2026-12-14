import { z } from "zod";
import { objectIdSchema } from "./common.validation.js";

const eventBodySchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(150, "Title cannot exceed 150 characters"),

  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters"),

  location: z
    .string()
    .trim()
    .min(2, "Location is required"),

  date: z
    .string()
    .refine(
      (value) => !Number.isNaN(Date.parse(value)),
      "Invalid event date"
    ),

  time: z
    .string()
    .trim()
    .min(1, "Time is required"),

  reporting_time: z
    .string()
    .trim()
    .optional(),

  available_slots: z.coerce
    .number()
    .int()
    .min(1, "Available slots must be at least 1"),

  total_slots: z.coerce
    .number()
    .int()
    .min(1, "Total slots must be at least 1"),

  per_slot_price: z.coerce
    .number()
    .min(0, "Price cannot be negative"),

  status: z
    .string()
    .optional(),

  event_category: z
    .string()
    .trim()
    .min(1, "Event category is required"),

  booking_start: z
    .string()
    .optional(),

  max_booking_per_user: z.coerce
    .number()
    .int()
    .min(1)
    .optional(),
});


export const createEventSchema = z.object({
  body: eventBodySchema,
  params: z.object({}),
  query: z.object({}),
});


export const editEventSchema = z.object({
  body: eventBodySchema.partial(),

  params: z.object({
    id: objectIdSchema,
  }),

  query: z.object({}),
});


export const eventIdSchema = z.object({
  body: z.object({}),

  params: z.object({
    id: objectIdSchema,
  }),

  query: z.object({}),
});


export const cancelEventSchema = z.object({
  body: z.object({
    cancel_message: z
      .string()
      .trim()
      .max(500, "Cancel message cannot exceed 500 characters")
      .optional(),
  }),

  params: z.object({
    id: objectIdSchema,
  }),

  query: z.object({}),
});