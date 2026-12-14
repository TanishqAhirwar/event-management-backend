import { z } from "zod";
import { objectIdSchema, paginationSchema } from "./common.validation.js";


export const bookTicketSchema = z.object({
  body: z.object({
    eventId: objectIdSchema,

    quantity: z.coerce
      .number()
      .int()
      .min(1, "Quantity must be at least 1"),
  }),

  params: z.object({}),

  query: z.object({}),
});


export const bookingEventSchema = z.object({
  body: z.object({}),

  params: z.object({
    eventId: objectIdSchema,
  }),

  query: paginationSchema,
});


export const myBookingsSchema = z.object({
  body: z.object({}),

  params: z.object({}),

  query: paginationSchema,
});