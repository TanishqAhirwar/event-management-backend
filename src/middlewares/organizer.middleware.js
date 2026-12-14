import { User } from "../models/user.model.js";
import ApiResponse from "../responses/api-response.js";

export const isOrganizer = async (req, res, next) => {
    try {
        const user = await User.findById(req.id);

        if (!user) {
            return res.status(404).json(
                new ApiResponse(false, null, "User not found")
            );
        }

        if (user.role !== "organizer") {
            return res.status(403).json(
                new ApiResponse(false, null, "Only organizers can perform this action")
            );
        }

        next();

    } catch (error) {
        next(error);
    }
};