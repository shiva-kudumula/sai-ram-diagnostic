import { Router } from "express";
import { body } from "express-validator";
import {
  createBooking,
  getBooking,
  myBookings,
} from "../controllers/bookingController.js";
import { protect } from "../middleware/authMiddleware.js";
const r = Router();
r.use(protect);
r.post(
  "/",
  [
    body("testId").isMongoId().withMessage("Invalid test."),
    body("patientName")
      .trim()
      .notEmpty()
      .withMessage("Patient name is required."),
    body("phone").trim().notEmpty().withMessage("Phone is required."),
    body("testDate").isISO8601().withMessage("A valid test date is required."),
    body("address").trim().notEmpty().withMessage("Address is required."),
  ],
  createBooking,
);
r.get("/my-bookings", myBookings);
r.get("/:id", getBooking);
export default r;
