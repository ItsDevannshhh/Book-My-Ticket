import express from "express";
import { getSeats } from "./seats.controller.js";

const router = express.Router();

router.get("/", getSeats);

export default router;