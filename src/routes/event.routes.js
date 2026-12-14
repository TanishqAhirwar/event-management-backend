import express from "express";

import {
  createEvent,
  editEvent,
  deleteEvent,
  publishEvent,
  cancelEvent,
  completeEvent,
  getMyEvents,
} from "../controller/event.controller.js";

import {
  getEventById,
  searchEvents,
  filterEvents,
  getAllPublishedEvents,
} from "../controller/eventDiscovery.controller.js";

import {
  getEventByIdSchema,
  searchEventsSchema,
  filterEventsSchema,
  getAllEventsSchema,
} from "../validation/eventDiscovery.validation.js";

import {
  createEventSchema,
  editEventSchema,
  eventIdSchema,
  cancelEventSchema,
} from "../validation/event.validation.js";

import { isAuthenticated } from "../middleware/isAuthenticated.js";
import { isOrganizer } from "../middleware/organizer.middileware.js";
import { upload } from "../middleware/multer.middileware.js";

import { validate } from "../middleware/validate.js";

const router = express.Router();

// ===========================
// Organizer Routes
// ===========================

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

// ===========================
// Public Discovery Routes
// ===========================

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