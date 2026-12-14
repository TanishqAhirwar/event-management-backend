import express from "express";

import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { isAdmin } from "../middlewares/admin.middleware.js";

import {
  blockUser,
  deleteUser,
  getAllEvents,
  getAllUsers,
} from "../controllers/admin.controller.js";

import { validate } from "../middlewares/validate.middleware.js"
import { adminUserIdSchema } from "../validations/admin.validation.js";

const router = express.Router();

router.get(
  "/users",
  isAuthenticated,
  isAdmin,
  getAllUsers
);

router.patch(
  "/users/:userId/block",
  isAuthenticated,
  isAdmin,
  validate(adminUserIdSchema),
  blockUser
);

router.delete(
  "/users/:userId",
  isAuthenticated,
  isAdmin,
  validate(adminUserIdSchema),
  deleteUser
);

router.get(
  "/events",
  isAuthenticated,
  isAdmin,
  getAllEvents
);

export default router;