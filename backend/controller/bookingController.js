import mongoose from "mongoose";
import crypto from "crypto";

import { Event } from "../model/eventModel.js";
import { Booking } from "../model/bookingModel.js";

import ApiResponse from "../response/pattern.js";

const generateBookingId = () => {
  return `BK-${Date.now()}-${crypto
    .randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;
};

export const bookTicket = async (req, res, next) => {
  const { eventId, quantity } = req.body;

  const qty = quantity;

 

  const session = await mongoose.startSession();

  try {
    let bookingData = null;

    await session.withTransaction(async () => {

      // -----------------------------
      // Find Event
      // -----------------------------
      const event = await Event.findOne(
        {
          _id: eventId,
          status: "Published",
          isDeleted: false,
        },
        null,
        { session }
      );

      if (!event) {
        throw new Error("Event not found");
      }

      // -----------------------------
      // Check Event Date
      // -----------------------------
      if (event.date < new Date()) {
        throw new Error("Event has already ended");
      }

      // -----------------------------
      // Prevent Duplicate Booking
      // -----------------------------
      const existingBooking = await Booking.findOne(
        {
          attendee: req.id,
          event: eventId,
          bookingStatus: {
            $ne: "Cancelled",
          },
        },
        null,
        { session }
      );

      if (existingBooking) {
        throw new Error("You have already booked this event");
      }

      // -----------------------------
      // Capacity Validation
      // -----------------------------
      if (event.available_slots < qty) {
        throw new Error("Not enough slots available");
      }

      // -----------------------------
      // Reserve Slots
      // -----------------------------
      const updatedEvent = await Event.findOneAndUpdate(
  {
    _id: eventId,
    available_slots: { $gte: qty },
  },
  {
    $inc: {
      available_slots: -qty,
    },
  },
  {
    new: true,
    session,
  }
);

if (!updatedEvent) {
  throw new Error("Not enough slots available");
}

      // -----------------------------
      // Create Booking
      // -----------------------------
      const [booking] = await Booking.create(
        [
          {
            bookingId: generateBookingId(),

            attendee: req.id,

            event: eventId,

            quantity: qty,

            totalAmount: qty * event.per_slot_price,

            bookingStatus: "Confirmed",
          },
        ],
        { session }
      );

      bookingData = await Booking.findById(
        booking._id,
        null,
        { session }
      )
        .populate(
          "attendee",
          "fullName email profilePic"
        )
        .populate(
          "event",
          "title venue date"
        );
    });

    return res.status(201).json(
      new ApiResponse(
        true,
        bookingData,
        "Ticket booked successfully"
      )
    );
  } catch (error) {
    next(error);
  } finally {
    session.endSession();
  }
};

export const getMyBookings = async (req, res, next) => {
  try {

    const skip = (page - 1) * limit;

    // -----------------------------
    // Fetch Bookings
    // -----------------------------
    const [bookings, totalBookings] = await Promise.all([
      Booking.find({
        attendee: req.id,
      })
        .populate(
          "event",
          "title venue date available_slots"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Booking.countDocuments({
        attendee: req.id,
      }),
    ]);

    // -----------------------------
    // Response
    // -----------------------------
    return res.status(200).json(
      new ApiResponse(
        true,
        {
          bookings,

          pagination: {
            page,

            limit,

            totalBookings,

            totalPages: Math.ceil(
              totalBookings / limit
            ),
          },
        },
        "Bookings fetched successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

export const getBookingsByEvent = async (req, res, next) => {
  try {
    const { eventId } = req.params;

    // -----------------------------
    // Check Event Ownership
    // -----------------------------
    const event = await Event.findOne({
      _id: eventId,
      creator: req.id,
      isDeleted: false,
    });

    if (!event) {
      return res.status(404).json(
        new ApiResponse(
          false,
          null,
          "Event not found"
        )
      );
    }

   const { page, limit } = req.query;

    const skip = (page - 1) * limit;

    // -----------------------------
    // Fetch Bookings
    // -----------------------------
    const [bookings, totalBookings] = await Promise.all([
      Booking.find({
        event: eventId,
      })
        .populate(
          "attendee",
          "fullName email profilePic"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Booking.countDocuments({
        event: eventId,
      }),
    ]);

    // -----------------------------
    // Response
    // -----------------------------
    return res.status(200).json(
      new ApiResponse(
        true,
        {
          event: {
            _id: event._id,
            title: event.title,
            venue: event.venue,
            date: event.date,
          },

          bookings,

          pagination: {
            page,

            limit,

            totalBookings,

            totalPages: Math.ceil(
              totalBookings / limit
            ),
          },
        },
        "Bookings fetched successfully"
      )
    );
  } catch (error) {
   next(error);
  }
};