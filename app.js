import express from "express";
import cookieParser from "cookie-parser";

import authRoutes from "./src/routes/auth.routes.js";
import eventRoutes from "./src/routes/event.routes.js";
import userRoutes from "./src/routes/user.routes.js";
import bookingRoutes from "./src/routes/booking.routes.js";
import adminRoutes from "./src/routes/admin.routes.js";

import morgan from "morgan";
import logger from "./src/utils/logger.js";
import helmet from "helmet";
import cors from "cors";
import mongoSanitize from "@exortek/express-mongo-sanitize";
import { globalRateLimiter } from "./src/middlewares/rate-limiter.middleware.js";
import {
  notFoundHandler,
  errorHandler,
} from "./src/middlewares/error.middleware.js";

const app = express();

// Security
app.use(helmet());

// CORS
app.use(
  cors({
    origin: process.env.BASE_URL,
    credentials: true,
  })
);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Input sanitization
app.use(mongoSanitize());

// Cookie parser
app.use(cookieParser());

// HTTP request logging
app.use(
  morgan("combined", {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  })
);

// Rate limiter
app.use(globalRateLimiter);

// API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/event", eventRoutes);
app.use("/api/v1/booking", bookingRoutes);
app.use("/api/v1/admin", adminRoutes);

// 404 handler
app.use(notFoundHandler);

// Centralized error handler
app.use(errorHandler);

export default app;
