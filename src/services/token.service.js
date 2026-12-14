import crypto from "crypto";
import jwt from "jsonwebtoken";

import { RefreshToken } from "../model/refreshToken.model.js";

/* -------------------------------------------------------------------------- */
/*                         Access Token Generation                            */
/* -------------------------------------------------------------------------- */

export const generateAccessToken = (userId) => {
  return jwt.sign(
    {
      userId,
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: "15m",
    }
  );
};

/* -------------------------------------------------------------------------- */
/*                        Refresh Token Generation                            */
/* -------------------------------------------------------------------------- */

export const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
};

/* -------------------------------------------------------------------------- */
/*                         Refresh Token Hashing                              */
/* -------------------------------------------------------------------------- */

export const hashRefreshToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

/* -------------------------------------------------------------------------- */
/*                    Save Refresh Token In Database                          */
/* -------------------------------------------------------------------------- */

export const saveRefreshToken = async (userId, refreshToken) => {
  const tokenHash = hashRefreshToken(refreshToken);

  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  );

  await RefreshToken.create({
    user: userId,
    tokenHash,
    expiresAt,
  });

  return refreshToken;
};

/* -------------------------------------------------------------------------- */
/*                           Generate Token Pair                               */
/* -------------------------------------------------------------------------- */

export const generateTokenPair = async (userId) => {
  const accessToken = generateAccessToken(userId);

  const refreshToken = generateRefreshToken();

  await saveRefreshToken(userId, refreshToken);

  return {
    accessToken,
    refreshToken,
  };
};