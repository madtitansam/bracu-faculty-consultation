// server/controllers/studentController.js
import Slot from "../models/Slot.js";
import Booking from "../models/Booking.js";

/* GET /student/dashboard  (now supports filters ?q=&date= and shows DONE) */
export const getStudentDashboard = async (req, res) => {
  const stu = req.session.student || { name: "", studentId: "" };

  const { q = "", date = "" } = req.query;

  // Build a safe filter for available slots
  const slotFilter = {
    status: "AVAILABLE",
    capacity: { $gt: 0 },
  };
  if (date && String(date).trim()) {
    slotFilter.date = String(date).trim(); // exact YYYY-MM-DD
  }
  if (q && String(q).trim()) {
    const rx = new RegExp(String(q).trim(), "i"); // case-insensitive
    slotFilter.$or = [{ facultyName: rx }, { initials: rx }];
  }

  const slots = await Slot.find(slotFilter)
    .sort({ date: 1, startTime: 1 })
    .lean();

  let bookings = [];
  if (stu.studentId) {
    bookings = await Booking.find({
      studentId: stu.studentId,
      status: { $in: ["BOOKED", "DONE"] }, // include completed for feedback
    })
      .sort({ date: 1, startTime: 1 })
      .lean();
  }

  const msg = req.session.msg || "";
  const error = req.session.error || "";
  req.session.msg = "";
  req.session.error = "";

  res.render("studentDashboard", {
    stu,
    slots,
    bookings,
    msg,
    error,
    filters: { q, date },
  });
};

/* POST /student/me (save identity in session) */
export const saveStudentIdentity = (req, res) => {
  const { name, studentId } = req.body;
  if (!name?.trim() || !studentId?.trim()) {
    req.session.error = "Please enter your name and student ID.";
    return res.redirect("/student/dashboard");
  }
  req.session.student = {
    name: name.trim(),
    studentId: studentId.trim(),
  };
  req.session.msg = "Identity saved.";
  res.redirect("/student/dashboard");
};

/* POST /student/book/:id  (atomic capacity check + decrement) */
export const bookSlot = async (req, res) => {
  try {
    const stu = req.session.student;
    if (!stu?.studentId) {
      req.session.error = "Set your identity first.";
      return res.redirect("/student/dashboard");
    }

    const slotId = req.params.id;

    // prevent duplicate booking for same slot + student (any status)
    const already = await Booking.exists({ slot: slotId, studentId: stu.studentId });
    if (already) {
      req.session.error = "You already booked this slot.";
      return res.redirect("/student/dashboard");
    }

    // atomically decrement capacity if available
    const updatedSlot = await Slot.findOneAndUpdate(
      { _id: slotId, status: "AVAILABLE", capacity: { $gt: 0 } },
      { $inc: { capacity: -1 } },
      { new: true }
    ).lean();

    if (!updatedSlot) {
      req.session.error = "Sorry, the slot just became unavailable.";
      return res.redirect("/student/dashboard");
    }

    await Booking.create({
      slot: updatedSlot._id,
      studentName: stu.name,
      studentId: stu.studentId,
      facultyName: updatedSlot.facultyName,
      initials: updatedSlot.initials,
      date: updatedSlot.date,
      startTime: updatedSlot.startTime,
      endTime: updatedSlot.endTime,
      status: "BOOKED",
    });

    req.session.msg = "Slot booked successfully.";
    res.redirect("/student/dashboard");
  } catch (e) {
    console.error(e);
    req.session.error = "Failed to book slot.";
    res.redirect("/student/dashboard");
  }
};

/* POST /student/cancel/:bookingId  (increment capacity back) */
export const cancelBooking = async (req, res) => {
  try {
    const stu = req.session.student;
    if (!stu?.studentId) {
      req.session.error = "Set your identity first.";
      return res.redirect("/student/dashboard");
    }

    const booking = await Booking.findOne({
      _id: req.params.bookingId,
      studentId: stu.studentId,
      status: "BOOKED",
    });

    if (!booking) {
      req.session.error = "Booking not found.";
      return res.redirect("/student/dashboard");
    }

    // return capacity to slot if slot still open
    await Slot.updateOne(
      { _id: booking.slot, status: "AVAILABLE" },
      { $inc: { capacity: 1 } }
    );

    booking.status = "CANCELLED";
    await booking.save();

    req.session.msg = "Booking cancelled.";
    res.redirect("/student/dashboard");
  } catch (e) {
    console.error(e);
    req.session.error = "Failed to cancel booking.";
    res.redirect("/student/dashboard");
  }
};

/* NEW: POST /student/feedback/:bookingId (only when status === DONE) */
export const submitFeedback = async (req, res) => {
  try {
    const stu = req.session.student;
    if (!stu?.studentId) {
      req.session.error = "Set your identity first.";
      return res.redirect("/student/dashboard");
    }

    const { rating, comment } = req.body;
    const r = parseInt(rating, 10);

    const booking = await Booking.findOne({
      _id: req.params.bookingId,
      studentId: stu.studentId,
      status: "DONE", // feedback allowed only when completed by faculty
    });

    if (!booking) {
      req.session.error = "Booking not eligible for feedback.";
      return res.redirect("/student/dashboard");
    }

    if (!(r >= 1 && r <= 5)) {
      req.session.error = "Please select a rating between 1 and 5.";
      return res.redirect("/student/dashboard");
    }
    if (booking.rating) {
      req.session.error = "Feedback already submitted.";
      return res.redirect("/student/dashboard");
    }

    booking.rating = r;
    booking.comment = (comment || "").trim();
    await booking.save();

    req.session.msg = "Thanks for your feedback!";
    res.redirect("/student/dashboard");
  } catch (e) {
    console.error(e);
    req.session.error = "Failed to submit feedback.";
    res.redirect("/student/dashboard");
  }
};
