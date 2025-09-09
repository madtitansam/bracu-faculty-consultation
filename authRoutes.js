// server/routes/authRoutes.js
import { Router } from "express";
import { renderSignup, renderLogin, postSignup, postLogin, logout } from "../controllers/authController.js";

const router = Router();

// pages
router.get("/signup", renderSignup);
router.get("/login", renderLogin);

// actions
router.post("/auth/signup", postSignup);
router.post("/auth/login", postLogin);
router.get("/auth/logout", logout);

export default router;
