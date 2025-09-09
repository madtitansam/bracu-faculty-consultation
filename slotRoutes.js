// server/routes/slotRoutes.js
import { Router } from "express";
import {
  getDashboard,
  saveIdentity,
  createSlot,
  deleteSlot,
  closeSlot,
  getSlotBookings,   // existing
  completeBooking,   // ✅ NEW
} from "../controllers/slotController.js";

const router = Router();

// Faculty dashboard (keeps using session identity)
router.get("/faculty/dashboard", getDashboard);

// Save/Update faculty identity in session
router.post("/faculty/me", saveIdentity);

// Create a slot
router.post("/slots", createSlot);

// Close a slot
router.post("/slots/:id/close", closeSlot);

// Delete a slot (only if it belongs to current initials)
router.post("/slots/:id/delete", deleteSlot);

// View bookings of a specific slot
router.get("/faculty/slots/:id/bookings", getSlotBookings);

// ✅ Mark a single booking as DONE (enables student feedback)
router.post("/faculty/bookings/:id/complete", completeBooking);

export default router;
