// server/controllers/adminController.js
import Slot from "../models/Slot.js";
import Booking from "../models/Booking.js";

export const getAdminDashboard = async (req, res) => {
  // keep it simple: require session.admin set by your auth controller
  if (!req.session.admin) return res.redirect("/login");

  const admin = req.session.admin;
  const msg = req.session.msg || "";
  const error = req.session.error || "";
  req.session.msg = "";
  req.session.error = "";

  // Simple stats (optional, safe)
  let stats = { slots: 0, bookings: 0 };
  try {
    stats.slots = await Slot.countDocuments({});
    stats.bookings = await Booking.countDocuments({});
  } catch (_) {
    // ignore stats errors – still render page
  }

  res.render("adminDashboard", { admin, msg, error, stats });
};
