// server/controllers/facultyBookingsController.js
import Booking from "../models/Booking.js";

/**
 * GET /faculty/bookings
 * Lists all bookings that belong to the faculty identity stored in session.
 */
export const getFacultyBookings = async (req, res) => {
  const fac = req.session.faculty || { name: "", initials: "" };

  if (!fac.initials) {
    req.session.error = "Set your identity first on the dashboard.";
    return res.redirect("/faculty/dashboard");
  }

  const msg = req.session.msg || "";
  const error = req.session.error || "";
  req.session.msg = "";
  req.session.error = "";

  const bookings = await Booking.find({ initials: fac.initials })
    .sort({ date: 1, startTime: 1 })
    .lean();

  res.render("facultyBookings", { fac, bookings, msg, error });
};
