import { Router } from "express";
import { getSearch } from "../controllers/publicController.js";

const router = Router();
router.get("/search", getSearch);
export default router;
