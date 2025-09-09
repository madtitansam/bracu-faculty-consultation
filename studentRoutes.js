// server/routes/studentRoutes.js
import { Router } from "express";
import {
  getStudentDashboard,
  saveStudentIdentity,
  bookSlot,
  cancelBooking,
  submitFeedback, // ✅ NEW
} from "../controllers/studentController.js";

const router = Router();

router.get("/student/dashboard", getStudentDashboard);
router.post("/student/me", saveStudentIdentity);
router.post("/student/book/:id", bookSlot);
router.post("/student/cancel/:bookingId", cancelBooking);

// ✅ Submit feedback on completed booking
router.post("/student/feedback/:bookingId", submitFeedback);

export default router;
