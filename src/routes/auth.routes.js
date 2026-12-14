import express from "express";

import {
  userRegister,
  userLogin,
  logOut,
  verifyEmail,
  resetPassword,
  forgotPassword,
  refreshAccessToken,
} from "../controller/auth.controller.js";

import { validate } from "../middleware/validate.js";

import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "../validation/auth.validation.js";


const router = express.Router();

router.post(
  "/register",
  validate(registerSchema),
  userRegister
);

router.post(
  "/login",
  validate(loginSchema),
  userLogin
);

router.get("/logout", logOut);

router.get(
  "/verify-email/:token",
  validate(verifyEmailSchema),
  verifyEmail
);

router.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  forgotPassword
);

router.post(
  "/reset-password/:token",
  validate(resetPasswordSchema),
  resetPassword
);

router.post(
  "/refresh-token",
  refreshAccessToken
);

export default router;