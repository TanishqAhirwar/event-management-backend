import express from "express";

import { isAuthenticated } from "../middleware/isAuthenticated.js";
import { isOrganizer } from "../middleware/organizer.middileware.js";

import {
  bookTicket,
  getMyBookings,
  getBookingsByEvent,
} from "../controller/bookingController.js";

import { bookingEventSchema, bookTicketSchema, myBookingsSchema } from "../validation/booking.validation.js";
import { validate } from "../middleware/validate.js";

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