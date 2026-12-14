import express from "express";

import { isAuthenticated } from "../middleware/isAuthenticated.js";
import { isAdmin } from "../middleware/admin.middileware.js";

import {
  blockUser,
  deleteUser,
  getAllEvents,
  getAllUsers,
} from "../controller/adminController.js";

import { validate } from "../middleware/validate.js";
import { adminUserIdSchema } from "../validation/admin.validation.js";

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