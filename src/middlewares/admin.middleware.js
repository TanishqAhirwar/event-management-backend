import { User } from "../models/user.model.js";
import ApiResponse from "../responses/api-response.js";

export const isAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.id);

    if (!user) {
      return res.status(404).json(
        new ApiResponse(
          false,
          null,
          "User not found"
        )
      );
    }

    if (user.role !== "admin") {
      return res.status(403).json(
        new ApiResponse(
          false,
          null,
          "Only admins can perform this action"
        )
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};