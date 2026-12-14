import express from "express";

import {
  createEvent,
  editEvent,
  deleteEvent,
  publishEvent,
  cancelEvent,
  completeEvent,
  getMyEvents,
} from "../controllers/event.controller.js";

import {
  getEventById,
  searchEvents,
  filterEvents,
  getAllPublishedEvents,
} from "../controllers/event-discovery.controller.js";

import {
  getEventByIdSchema,
  searchEventsSchema,
  filterEventsSchema,
  getAllEventsSchema,
} from "../validations/event-discovery.validation.js";

import {
  createEventSchema,
  editEventSchema,
  eventIdSchema,
  cancelEventSchema,
} from "../validations/event.validation.js";

import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { isOrganizer } from "../middlewares/organizer.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

import { validate } from "../middlewares/validate.middleware.js";

const router = express.Router();

// Organizer Routes

// Create Event
router.post(
  "/create-event",
  isAuthenticated,
  isOrganizer,
  upload.single("thumbnail"),
  validate(createEventSchema),
  createEvent
);

// Get My Events
router.get(
  "/my-events",
  isAuthenticated,
  isOrganizer,
  getMyEvents
);

// Edit Event
router.put(
  "/:id",
  isAuthenticated,
  isOrganizer,
  upload.single("thumbnail"),
  validate(editEventSchema),
  editEvent
);

// Delete Event
router.delete(
  "/:id",
  isAuthenticated,
  isOrganizer,
  validate(eventIdSchema),
  deleteEvent
);

// Publish Event
router.patch(
  "/:id/publish",
  isAuthenticated,
  isOrganizer,
  validate(eventIdSchema),
  publishEvent
);

// Cancel Event
router.patch(
  "/:id/cancel",
  isAuthenticated,
  isOrganizer,
  validate(cancelEventSchema),
  cancelEvent
);

// Complete Event
router.patch(
  "/:id/complete",
  isAuthenticated,
  isOrganizer,
  validate(eventIdSchema),
  completeEvent
);


// Public Discovery Routes
router.get(
  "/search",
  validate(searchEventsSchema),
  searchEvents
);

router.get(
  "/filter",
  validate(filterEventsSchema),
  filterEvents
);

router.get(
  "/",
  validate(getAllEventsSchema),
  getAllPublishedEvents
);

router.get(
  "/:id",
  validate(getEventByIdSchema),
  getEventById
);

export default router;