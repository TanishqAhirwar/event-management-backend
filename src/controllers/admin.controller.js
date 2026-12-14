import { User } from "../models/user.model.js";
import ApiResponse from "../responses/api-response.js";
import { Event } from "../models/event.model.js";

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select("-password -verificationToken -resetPasswordToken");

    return res.status(200).json(
      new ApiResponse(
        true,
        users,
        "Users fetched successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

export const blockUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json(
        new ApiResponse(
          false,
          null,
          "User not found"
        )
      );
    }

    if (user.role === "admin") {
      return res.status(403).json(
        new ApiResponse(
          false,
          null,
          "Admin cannot be blocked"
        )
      );
    }

    user.isBlocked = true;

    await user.save();

    return res.status(200).json(
      new ApiResponse(
        true,
        null,
        "User blocked successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json(
        new ApiResponse(
          false,
          null,
          "User not found"
        )
      );
    }

    if (user.role === "admin") {
      return res.status(403).json(
        new ApiResponse(
          false,
          null,
          "Admin cannot be deleted"
        )
      );
    }

    await User.findByIdAndDelete(userId);

    return res.status(200).json(
      new ApiResponse(
        true,
        null,
        "User deleted successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

export const getAllEvents = async (req, res, next) => {
  try {
    const events = await Event.find()
      .populate("creator", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json(
      new ApiResponse(
        true,
        events,
        "Events fetched successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};