import express from "express";
import { bookSeats, getBookings, cancelBooking } from "./booking.controller.js";
import authenticate from "../auth/auth.middleware.js";

const router = express.Router();

router.get("/", authenticate, getBookings);
router.post("/", authenticate, bookSeats);
router.delete("/:bookingId", authenticate, cancelBooking);

export default router;