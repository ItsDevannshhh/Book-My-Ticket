import ApiError from "../../common/utils/api-error.js";
import ApiResponse from "../../common/utils/api-response.js";
import * as seatsService from "./seats.service.js";

const getSeats = async (req, res) => {
  const { movie, time } = req.query;

  if (!movie || !time) {
    throw ApiError.badRequest("Movie and time are required");
  }

  const seats = await seatsService.getSeats(movie, time);

  return ApiResponse.ok(res, "Seats fetched successfully", { seats });
};

export { getSeats };