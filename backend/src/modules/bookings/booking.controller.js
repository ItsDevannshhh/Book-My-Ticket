import ApiError from "../../common/utils/api-error.js";
import ApiResponse from "../../common/utils/api-response.js";
import * as bookingService from "./booking.service.js";

const bookSeats = async (req, res) => {
    const { seats, movie, time } = req.body;

    if (!seats || !Array.isArray(seats) || seats.length === 0) {
        throw ApiError.badRequest("Seats array is required");
    }

    if (!movie || !time) {
        throw ApiError.badRequest("Movie and time are required");
    }

    const userId = req.user.id;

    const bookings = await bookingService.bookSeats(
        userId,
        seats,
        movie,
        time
    );

    ApiResponse.ok(res, "Seats booked successfully", {
        bookings,
    });
};

const getBookings = async (req, res) => {
    const userId = req.user.id;
    const bookings = await bookingService.getBookings(userId);
    ApiResponse.ok(res, "Bookings fetched successfully", {
        bookings,
    });
};

const cancelBooking = async (req, res) => {
    const userId = req.user.id;
    const bookingId = Number(req.params.bookingId);

    if (!bookingId || Number.isNaN(bookingId)) {
        throw ApiError.badRequest("Valid booking ID is required");
    }

    const cancelledBooking = await bookingService.cancelBooking(userId, bookingId);

    ApiResponse.ok(res, "Booking cancelled successfully", {
        cancelledBooking,
    });
};

export { bookSeats, getBookings, cancelBooking };