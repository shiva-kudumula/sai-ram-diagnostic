import { validationResult } from "express-validator";
import Booking from "../models/Booking.js";
import Test from "../models/Test.js";
export async function createBooking(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res
        .status(400)
        .json({ success: false, message: errors.array()[0].msg });
    const { testId, patientName, phone, testDate, address } = req.body;
    const test = await Test.findOne({ _id: testId, isAvailable: true });
    if (!test)
      return res
        .status(404)
        .json({ success: false, message: "This test is not available." });
    if (new Date(testDate) < new Date(new Date().toDateString()))
      return res
        .status(400)
        .json({ success: false, message: "Test date cannot be in the past." });
    const booking = await Booking.create({
      patient: req.user._id,
      patientName,
      phone,
      test: test._id,
      testName: test.name,
      price: test.price,
      testDate,
      address,
    });
    res.status(201).json({ success: true, booking });
  } catch (e) {
    next(e);
  }
}
export async function myBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ patient: req.user._id }).sort({
      testDate: -1,
    });
    res.json({ success: true, bookings });
  } catch (e) {
    next(e);
  }
}
export async function getBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking)
      return res
        .status(404)
        .json({ success: false, message: "Booking not found." });
    if (req.user.role !== "admin" && !booking.patient.equals(req.user._id))
      return res
        .status(403)
        .json({ success: false, message: "You cannot access this booking." });
    res.json({ success: true, booking });
  } catch (e) {
    next(e);
  }
}
export async function allBookings(req, res, next) {
  try {
    const bookings = await Booking.find()
      .sort({ createdAt: -1 })
      .populate("patient", "name email phone");
    res.json({ success: true, bookings });
  } catch (e) {
    next(e);
  }
}
export async function updateBooking(req, res, next) {
  try {
    const { status } = req.body;
    if (!["Pending", "Confirmed", "Completed", "Cancelled"].includes(status))
      return res
        .status(400)
        .json({ success: false, message: "Invalid booking status." });
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );
    if (!booking)
      return res
        .status(404)
        .json({ success: false, message: "Booking not found." });
    res.json({ success: true, booking });
  } catch (e) {
    next(e);
  }
}
