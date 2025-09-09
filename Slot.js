// server/models/Slot.js
import mongoose from "mongoose";

const SlotSchema = new mongoose.Schema(
  {
    facultyName: { type: String, required: true },
    initials: { type: String, required: true },
    date: { type: String, required: true },      // "YYYY-MM-DD"
    startTime: { type: String, required: true }, // "HH:mm"
    endTime: { type: String, required: true },   // "HH:mm"
    capacity: { type: Number, default: 1, min: 0 }, // 👈 allow 0 so booking can exhaust capacity
    status: { type: String, enum: ["AVAILABLE", "CLOSED"], default: "AVAILABLE" },
  },
  { timestamps: true }
);

export default mongoose.model("Slot", SlotSchema);
