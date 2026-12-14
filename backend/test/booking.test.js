import test from "node:test";
import assert from "node:assert/strict";
import Booking from "../models/Booking.js";
import Test from "../models/Test.js";
import {
  createBooking,
  getBooking,
  updateBooking,
} from "../controllers/bookingController.js";
const response = () => ({
  status(code) {
    this.code = code;
    return this;
  },
  json(data) {
    this.data = data;
  },
});
test("patient cannot read someone else’s booking", async (t) => {
  t.mock.method(Booking, "findById", async () => ({
    patient: { equals: () => false },
  }));
  const res = response();
  await getBooking(
    { params: { id: "b" }, user: { role: "patient", _id: "p" } },
    res,
    assert.fail,
  );
  assert.equal(res.code, 403);
});
test("invalid booking status rejected before storage", async () => {
  const res = response();
  await updateBooking({ body: { status: "Unknown" } }, res, assert.fail);
  assert.equal(res.code, 400);
});
test("unavailable tests cannot be booked", async (t) => {
  t.mock.method(Test, "findOne", async () => null);
  const res = response();
  await createBooking({ body: { testId: "x" } }, res, assert.fail);
  assert.equal(res.code, 404);
});
test("price comes from catalogue, patient comes from session", async (t) => {
  t.mock.method(Test, "findOne", async () => ({
    _id: "t",
    name: "Sample",
    price: 175,
  }));
  t.mock.method(Booking, "create", async (record) => record);
  const res = response();
  await createBooking(
    {
      body: { testId: "t", testDate: "2099-01-01", price: 0, patient: "x" },
      user: { _id: "p" },
    },
    res,
    assert.fail,
  );
  assert.equal(res.code, 201);
  assert.equal(res.data.booking.price, 175);
  assert.equal(res.data.booking.patient, "p");
});
