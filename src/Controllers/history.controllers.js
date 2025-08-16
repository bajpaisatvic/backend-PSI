import { User } from "../models/user.models.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";

const getUserHistory = asyncHandler(async (req, res) => {
  const user_id = req.user?._id;
  if (!user_id) {
    throw new ApiError(401, "Did not received user ID");
  }
  if (!mongoose.isValidObjectId(user_id)) {
    throw new ApiError(401, "Not a valid user id");
  }
  const user = await User.findById(new mongoose.Types.ObjectId(user_id));

  if (!user) {
    throw new ApiError(404, "User not found!");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, user.history, "User history fetched successfully!")
    );
});

export { getUserHistory };
