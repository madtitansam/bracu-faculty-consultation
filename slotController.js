// server/controllers/slotController.js
import Slot from "../models/Slot.js";
import Booking from "../models/Booking.js"; // ✅ already present

export const getDashboard = async (req, res) => {
  const fac = req.session.faculty || { name: "", initials: "" };
  let mySlots = [];
  if (fac.initials) {
    mySlots = await Slot.find({ initials: fac.initials })
      .sort({ date: 1, startTime: 1 })
      .lean();
  }
  const msg = req.session.msg || "";
  const error = req.session.error || "";
  req.session.msg = "";
  req.session.error = "";

  res.render("facultyDashboard", { fac, mySlots, msg, error });
};

export const saveIdentity = (req, res) => {
  const { name, initials } = req.body;
  if (!name?.trim() || !initials?.trim()) {
    req.session.error = "Please enter your name and initials.";
    return res.redirect("/faculty/dashboard");
  }
  req.session.faculty = {
    name: name.trim(),
    initials: initials.trim().toUpperCase(),
  };
  req.session.msg = "Identity saved.";
  res.redirect("/faculty/dashboard");
};

export const createSlot = async (req, res) => {
  try {
    const fac = req.session.faculty;
    if (!fac?.initials) {
      req.session.error = "Set your faculty identity first.";
      return res.redirect("/faculty/dashboard");
    }

    const { date, startTime, endTime, capacity } = req.body;
    if (!date || !startTime || !endTime) {
      req.session.error = "Please fill all slot fields.";
      return res.redirect("/faculty/dashboard");
    }
    if (startTime >= endTime) {
      req.session.error = "End time must be after start time.";
      return res.redirect("/faculty/dashboard");
    }

    await Slot.create({
      facultyName: fac.name,
      initials: fac.initials,
      date,
      startTime,
      endTime,
      capacity: Math.max(1, parseInt(capacity || "1", 10)),
    });

    req.session.msg = "Slot created.";
    res.redirect("/faculty/dashboard");
  } catch (e) {
    console.error(e);
    req.session.error = "Failed to create slot.";
    res.redirect("/faculty/dashboard");
  }
};

export const deleteSlot = async (req, res) => {
  try {
    const fac = req.session.faculty;
    if (!fac?.initials) {
      req.session.error = "Set identity first.";
      return res.redirect("/faculty/dashboard");
    }
    await Slot.deleteOne({ _id: req.params.id, initials: fac.initials });
    req.session.msg = "Slot deleted.";
    res.redirect("/faculty/dashboard");
  } catch (e) {
    console.error(e);
    req.session.error = "Failed to delete slot.";
    res.redirect("/faculty/dashboard");
  }
};

/* NEW: close a slot (make it unavailable to students) */
export const closeSlot = async (req, res) => {
  try {
    const fac = req.session.faculty;
    if (!fac?.initials) {
      req.session.error = "Set identity first.";
      return res.redirect("/faculty/dashboard");
    }

    const updated = await Slot.findOneAndUpdate(
      { _id: req.params.id, initials: fac.initials, status: "AVAILABLE" },
      { status: "CLOSED" },
      { new: true }
    );

    if (!updated) {
      req.session.error = "Could not close slot (maybe already closed).";
    } else {
      req.session.msg = "Slot closed.";
    }
    res.redirect("/faculty/dashboard");
  } catch (e) {
    console.error(e);
    req.session.error = "Failed to close slot.";
    res.redirect("/faculty/dashboard");
  }
};

/* ✅ NEW: GET /faculty/slots/:id/bookings — show all bookings for this slot */
export const getSlotBookings = async (req, res) => {
  try {
    const fac = req.session.faculty;
    if (!fac?.initials) {
      req.session.error = "Set identity first.";
      return res.redirect("/faculty/dashboard");
    }

    const slot = await Slot.findOne({
      _id: req.params.id,
      initials: fac.initials, // ensure the slot belongs to this faculty
    }).lean();

    if (!slot) {
      req.session.error = "Slot not found.";
      return res.redirect("/faculty/dashboard");
    }

    const bookings = await Booking.find({ slot: slot._id })
      .sort({ status: 1, studentName: 1 })
      .lean();

    res.render("facultyBookings", {
      slot,
      bookings,
      fac,
    });
  } catch (e) {
    console.error(e);
    req.session.error = "Failed to load bookings.";
    res.redirect("/faculty/dashboard");
  }
};

/* ✅ NEW: POST /faculty/bookings/:id/complete — mark a booking as DONE */
export const completeBooking = async (req, res) => {
  try {
    const fac = req.session.faculty;
    if (!fac?.initials) {
      req.session.error = "Set identity first.";
      return res.redirect("/faculty/dashboard");
    }

    const booking = await Booking.findOne({ _id: req.params.id, status: "BOOKED" });
    if (!booking) {
      req.session.error = "Booking not found or already completed.";
      return res.redirect("back");
    }

    // ensure the booking belongs to a slot owned by this faculty
    const slot = await Slot.findOne({ _id: booking.slot, initials: fac.initials });
    if (!slot) {
      req.session.error = "You can only complete bookings for your own slots.";
      return res.redirect("back");
    }

    booking.status = "DONE";
    await booking.save();

    req.session.msg = "Marked as completed.";
    res.redirect("back");
  } catch (e) {
    console.error(e);
    req.session.error = "Failed to mark booking as completed.";
    res.redirect("back");
  }
};
