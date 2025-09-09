// server/app.js
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

import path from "path";
import express from "express";
import session from "express-session";
import morgan from "morgan";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";

import slotRoutes from "./routes/slotRoutes.js";
import studentRoutes from "./routes/studentRoutes.js"; // you already have this
import authRoutes from "./routes/authRoutes.js";       // ✅ add this
import adminRoutes from "./routes/adminRoutes.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// DB
await connectDB();

// views
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(morgan("dev"));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "devsecret",
    resave: false,
    saveUninitialized: true,
  })
);

// home -> login (keeps it simple)
app.get("/", (req, res) => res.redirect("/login"));

// mount routes (order doesn’t matter here)
app.use("/", authRoutes);
app.use("/", slotRoutes);
app.use("/", studentRoutes);
app.use("/", adminRoutes); 
// health
app.get("/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running http://localhost:${PORT}`));
