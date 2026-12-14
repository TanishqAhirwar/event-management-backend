import { User } from "../model/userModel.js";
import ApiResponse from "../response/pattern.js";
import { transporter } from "../config/nodemailer.js";
import { generateTokenPair } from "../services/token.service.js";
import Bcrypt from "bcrypt";
import crypto from "crypto";
import  {RefreshToken} from "../model/refreshToken.model.js";
import { generateAccessToken, generateRefreshToken, hashRefreshToken } from "../services/token.service.js";

export const userRegister = async (req, res, next) => {
  const { fullName, email, password } = req.body;
  try {

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res
        .status(409)
        .json(new ApiResponse(false, null, "Email already exists"));
    }

    let hashedPassword = await Bcrypt.hash(password, 10);
    const user = await User.create({
      fullName,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    const verificationToken = crypto.randomBytes(32).toString("hex");

    user.verificationToken = verificationToken;

    await user.save();

    const userResponse = {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
    };

    const verificationLink = `${process.env.BASE_URL}/api/v1/auth/verify-email/${verificationToken}`;
    const mailOption = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Verify Your Email",
      html: `
      <h2>Hello ${user.fullName}</h2>

      <p>Thank you for registering.</p>

      <p>Please click the button below to verify your email.</p>

      <a href="${verificationLink}">
          Verify Email
      </a>

      <p>If you didn't create this account, ignore this email.</p>
  `,
    };

    try {
      await transporter.sendMail(mailOption);
    } catch (error) {
      console.log("Mail sending failed:", error.message);
    }

    return res
      .status(201)
      .json(
        new ApiResponse(
          true,
          userResponse,
          "Registration successful. Please verify your email.",
        ),
      );
  } catch (error) {
    next(error);
  }
};

export const userLogin = async (req, res, next) => {
  const { email, password } = req.body;

  try {

    // ------------------------------------------------------------------------
    // Find User
    // ------------------------------------------------------------------------

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res
        .status(404)
        .json(
          new ApiResponse(
            false,
            null,
            "User not found"
          )
        );
    }

    // ------------------------------------------------------------------------
    // Compare Password
    // ------------------------------------------------------------------------

    const isMatch = await Bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res
        .status(401)
        .json(
          new ApiResponse(
            false,
            null,
            "Invalid password"
          )
        );
    }

    // ------------------------------------------------------------------------
    // Email Verification
    // ------------------------------------------------------------------------

    if (!user.isVerified) {
      return res.status(403).json(
        new ApiResponse(
          false,
          null,
          "Please verify your email before logging in."
        )
      );
    }

    // ------------------------------------------------------------------------
    // Generate Access + Refresh Token
    // ------------------------------------------------------------------------

    const { accessToken, refreshToken } =
      await generateTokenPair(user._id);

    // ------------------------------------------------------------------------
    // User Response
    // ------------------------------------------------------------------------

    const userResponse = {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    };

    // ------------------------------------------------------------------------
    // Send Response
    // ------------------------------------------------------------------------

    return res
      .status(200)

      // Access Token
      .cookie("token", accessToken, {
        maxAge: 15 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      })

      // Refresh Token
      .cookie("refreshToken", refreshToken, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      })

      .json(
        new ApiResponse(
          true,
          userResponse,
          "User Login successfully"
        )
      );
  } catch (error) {
    next(error);
  }
};

export const logOut = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    // Revoke refresh token from database
    if (refreshToken) {
      const tokenHash = hashRefreshToken(refreshToken);

      await RefreshToken.deleteOne({
        tokenHash,
      });
    }

    return res
      .status(200)
      .clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      })
      .clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      })
      .json(
        new ApiResponse(
          true,
          null,
          "Logged Out Successfully"
        )
      );
  } catch (error) {
    next(error);
  }
};

export const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({
      verificationToken: token,
    });

    if (!user) {
      return res
        .status(400)
        .json(
          new ApiResponse(false, null, "Invalid or expired verification token"),
        );
    }

    user.isVerified = true;
    user.verificationToken = null;

    await user.save();

    return res
      .status(200)
      .json(new ApiResponse(true, null, "Email verified successfully"));
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({
      email: email.toLowerCase(),
    });

    // Security reason:
    // Email exist kare ya na kare,
    // same response dena better hota hai.

    if (!user) {
      return res
        .status(200)
        .json(
          new ApiResponse(
            true,
            null,
            "If this email is registered, a password reset link has been sent.",
          ),
        );
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    user.resetPasswordToken = resetToken;

    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    const resetLink = `${process.env.BASE_URL}/api/v1/auth/reset-password/${resetToken}`;

    const mailOption = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Reset Password",
      html: `
        <h2>Hello ${user.fullName}</h2>

        <p>Click below to reset your password.</p>

        <a href="${resetLink}">
          Reset Password
        </a>

        <p>This link will expire in 15 minutes.</p>
      `,
    };

    try {
      await transporter.sendMail(mailOption);
    } catch (error) {
      console.log(error.message);
    }

    return res
      .status(200)
      .json(
        new ApiResponse(true, null, "Password reset link sent successfully."),
      );
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;

    const { password } = req.body;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: {
        $gt: Date.now(),
      },
    });

    if (!user) {
      return res
        .status(400)
        .json(new ApiResponse(false, null, "Invalid or expired reset token"));
    }

    const hashedPassword = await Bcrypt.hash(password, 10);

    user.password = hashedPassword;

    user.resetPasswordToken = null;

    user.resetPasswordExpires = null;

    await user.save();

    return res
      .status(200)
      .json(new ApiResponse(true, null, "Password reset successfully"));
  } catch (error) {
    next(error);
  }
};

export const refreshAccessToken = async (req, res, next) => {
  try {
    // ------------------------------------------------------------------------
    // Get Refresh Token
    // ------------------------------------------------------------------------

    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json(
        new ApiResponse(
          false,
          null,
          "Refresh token is required"
        )
      );
    }

    // ------------------------------------------------------------------------
    // Hash Incoming Refresh Token
    // ------------------------------------------------------------------------

   const tokenHash = hashRefreshToken(refreshToken);

    // ------------------------------------------------------------------------
    // Find Valid Refresh Token
    // ------------------------------------------------------------------------

    const storedToken = await RefreshToken.findOne({
      tokenHash,
      expiresAt: {
        $gt: new Date(),
      },
    });

    if (!storedToken) {
      return res.status(401).json(
        new ApiResponse(
          false,
          null,
          "Invalid or expired refresh token"
        )
      );
    }

    // ------------------------------------------------------------------------
    // Generate New Token Pair
    // ------------------------------------------------------------------------

    const newAccessToken = generateAccessToken(
      storedToken.user
    );

    const newRefreshToken = generateRefreshToken();

const newTokenHash = hashRefreshToken(
  newRefreshToken
);

    const newExpiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000
    );

    // ------------------------------------------------------------------------
    // Rotate Refresh Token
    // ------------------------------------------------------------------------

    await RefreshToken.findByIdAndUpdate(
      storedToken._id,
      {
        tokenHash: newTokenHash,
        expiresAt: newExpiresAt,
      }
    );

    // ------------------------------------------------------------------------
    // Set New Cookies
    // ------------------------------------------------------------------------

    return res
      .status(200)

      .cookie("token", newAccessToken, {
        maxAge: 15 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      })

      .cookie("refreshToken", newRefreshToken, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      })

      .json(
        new ApiResponse(
          true,
          null,
          "Access token refreshed successfully"
        )
      );
  } catch (error) {
    next(error);
  }
};
