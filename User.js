// server/models/User.js
import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["STUDENT", "FACULTY", "ADMIN"], required: true },

    // Common
    name: { type: String, required: true },
    email: { type: String, required: true }, // ✅ NEW

    // Student-only
    studentId: { type: String },

    // Faculty-only
    initials: { type: String },

    // Minimal password (plain text by request: no auth complexity)
    password: { type: String, required: true },
  },
  { timestamps: true }
);

// Useful uniqueness
UserSchema.index({ role: 1, studentId: 1 }, { unique: true, sparse: true });
UserSchema.index({ role: 1, initials: 1 }, { unique: true, sparse: true });
UserSchema.index({ email: 1 }, { unique: true }); // ✅ no duplicate emails

export default mongoose.model("User", UserSchema);
