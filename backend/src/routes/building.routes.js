import express from "express";
import { getBuilding } from "../controllers/building.controller.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);
router.get("/", getBuilding);

export default router;
