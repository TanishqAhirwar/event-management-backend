import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      index: true,
      trim: true,
    },

    attendee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
    },

    totalAmount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    bookingStatus: {
      type: String,
      enum: [
        "Pending",
        "Confirmed",
        "Cancelled",
      ],
      default: "Pending",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

/* -------------------------------------------------------------------------- */
/*                                  Indexes                                   */
/* -------------------------------------------------------------------------- */

// Fast search for user's bookings
bookingSchema.index({ attendee: 1 });

// Fast search for event bookings
bookingSchema.index({ event: 1 });

// Fast search by booking status
bookingSchema.index({ bookingStatus: 1 });

// Prevent duplicate active bookings
bookingSchema.index(
  { attendee: 1, event: 1 },
  {
    unique: true,
    partialFilterExpression: {
      bookingStatus: {
        $ne: "Cancelled",
      },
    },
  }
);

export const Booking = mongoose.model("Booking", bookingSchema);