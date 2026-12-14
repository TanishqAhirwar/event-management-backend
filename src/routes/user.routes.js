import express from "express";
import { isAuthenticated } from "../middleware/isAuthenticated.js";
import { isAdmin } from "../middleware/admin.middileware.js";
import { updateUserRole, uploadProfile } from "../controller/user.controller.js";
import upload from "../config/multer.js";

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
