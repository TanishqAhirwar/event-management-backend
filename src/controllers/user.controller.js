import {User} from "../models/user.model.js";
import ApiResponse from "../responses/api-response.js";
import AppError from "../errors/app.error.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../services/cloudinary.service.js";


export const uploadProfile = async (req, res, next) => {
  let uploadedImage;

  try {
    // Check if file exists
    if (!req.file) {
      throw new AppError("Please upload a profile image", 400);
    }

    // Upload image to Cloudinary
    uploadedImage = await uploadToCloudinary(req.file.buffer);

    // Update user profile
    const user = await User.findByIdAndUpdate(
      req.id,
      {
        profilePic: uploadedImage.url,
        profilePicPublicId: uploadedImage.publicId,
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password -refreshToken");

    if (!user) {

      throw new AppError("User not found", 404);
    }

    return res.status(200).json(
      new ApiResponse(
        true,
        user,
        "Profile image uploaded successfully"
      )
    );

  } catch (error) {
    // Cleanup newly uploaded image if database update fails
    if (uploadedImage?.publicId) {
      try {
        await deleteFromCloudinary(uploadedImage.publicId);
      } catch (cleanupError) {
        console.error("Cloudinary cleanup failed:", cleanupError);
      }
    }

    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
    try {

        const { id } = req.params;
        const { role } = req.body;

        if (!["user", "organizer", "admin"].includes(role)) {
            return res.status(400).json(
                new ApiResponse(false, null, "Invalid Role")
            );
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json(
                new ApiResponse(false, null, "User not found")
            );
        }

        user.role = role;

        await user.save();

        return res.status(200).json(
            new ApiResponse(true, user, "Role Updated Successfully")
        );

    } catch (error) {
       next(error);
    }
};