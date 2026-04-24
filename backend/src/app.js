import cors from "cors";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import authRoute from "./modules/auth/auth.routes.js";
import bookingsRoute from "./modules/bookings/booking.routes.js";
import seatsRoute from "./modules/seats/seats.routes.js";
import ApiError from "./common/utils/api-error.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from frontend directory
app.use(express.static(path.join(__dirname, "../../frontend")));

// Serve the main index.html for the homepage
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../../frontend/index.html"));
});

// API routes
app.use("/api/auth", authRoute); // auth
app.use("/api/seats", seatsRoute); // seats
app.use("/api/bookings", bookingsRoute); // bookings


// Catch-all for undefined routes
app.all(/.*/, (req, res) => {
  throw ApiError.notFound(`Route ${req.originalUrl} not found`);
});

// Simple Global Error Handler
app.use((err, req, res, next) => {
  console.error("Error:", err.message);
  
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      data: null,
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal server error",
    data: null,
  });
});

export default app;
