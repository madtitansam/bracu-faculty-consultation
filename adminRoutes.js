// server/routes/adminRoutes.js
import { Router } from "express";
import { getAdminDashboard } from "../controllers/adminController.js";

const router = Router();

// Minimal admin home
router.get("/admin/dashboard", getAdminDashboard);

export default router;
