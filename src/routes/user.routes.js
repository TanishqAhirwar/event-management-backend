import express from "express";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { isAdmin } from "../middlewares/admin.middleware.js";
import { updateUserRole, uploadProfile } from "../controllers/user.controller.js";
import upload from "../config/multer.config.js";

const router = express.Router();

// Profile image upload
router.patch(
  "/profile",
  isAuthenticated,
  upload.single("profilePic"),
  uploadProfile,
);

router.patch("/:id/updateUserRole", isAuthenticated, isAdmin, updateUserRole);

export default router;
