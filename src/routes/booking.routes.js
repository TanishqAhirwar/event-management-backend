import express from "express";

import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { isOrganizer } from "../middlewares/organizer.middleware.js";

import {
  bookTicket,
  getMyBookings,
  getBookingsByEvent,
} from "../controllers/booking.controller.js";

import { bookingEventSchema, bookTicketSchema, myBookingsSchema } from "../validations/booking.validation.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = express.Router();

router.post(
  "/",
  isAuthenticated,
  validate(bookTicketSchema),
  bookTicket
);

router.get(
  "/my-bookings",
  isAuthenticated,
  validate(myBookingsSchema),
  getMyBookings
);

router.get(
  "/event/:eventId",
  isAuthenticated,
  isOrganizer,
  validate(bookingEventSchema),
  getBookingsByEvent
);

export default router;