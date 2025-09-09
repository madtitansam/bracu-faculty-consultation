import Booking from "../models/Booking.js";

export const bookSlot = async (req, res) => {
  try {
    const booking = new Booking(req.body);
    await booking.save();
    res.json({ message: "Slot booked", booking });
  } catch (err) {
    res.status(500).json({ error: "Booking failed" });
  }
};

export const getBookings = async (req, res) => {
  const bookings = await Booking.find().populate("slot").populate("student");
  res.json(bookings);
};
