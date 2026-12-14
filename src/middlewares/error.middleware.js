import ApiResponse from "../responses/api-response.js";
import logger from "../utils/logger.js";

export const notFoundHandler = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export const errorHandler = (error, req, res, next) => {
  // If headers are already sent, let Express finish handling the response.
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal Server Error";
  let data = error.details ?? null;

  // Mongoose validation error
  if (error.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    data = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  }

  // Invalid MongoDB ObjectId
  if (error.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${error.path || "resource"} id`;
    data = null;
  }

  // MongoDB duplicate key error
  if (error.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(error.keyPattern || error.keyValue || {});
    message = fields.length
      ? `Duplicate value for: ${fields.join(", ")}`
      : "Duplicate resource";
    data = null;
  }

  // Never expose internal error details in production.
  if (statusCode >= 500 && process.env.NODE_ENV === "production") {
    message = "Internal Server Error";
    data = null;
  }

  logger.error(`${req.method} ${req.originalUrl} -> ${statusCode}`, error);

  return res
    .status(statusCode)
    .json(new ApiResponse(false, data, message));
};
