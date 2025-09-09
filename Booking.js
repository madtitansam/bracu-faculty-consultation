// server/models/Booking.js
import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema(
  {
    slot: { type: mongoose.Schema.Types.ObjectId, ref: "Slot", required: true },
    studentName: { type: String, required: true },
    studentId:   { type: String, required: true },

    // snapshot for easy rendering
    facultyName: { type: String, required: true },
    initials:    { type: String, required: true },
    date:        { type: String, required: true },
    startTime:   { type: String, required: true },
    endTime:     { type: String, required: true },

    status: { type: String, enum: ["BOOKED", "CANCELLED", "DONE"], default: "BOOKED" },

    // feedback (allowed only when status === "DONE")
    rating:  { type: Number, min: 1, max: 5 },
    comment: { type: String },
  },
  { timestamps: true }
);

// same protection: no duplicate booking for the same student+slot
BookingSchema.index({ slot: 1, studentId: 1 }, { unique: true });

export default mongoose.model("Booking", BookingSchema);
