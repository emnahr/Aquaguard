import express from "express";
import { getAlerts, getAlert, createAlert, updateAlert, deleteAlert } from "../controllers/alert.controller.js";
import { protect, adminOnly, staffOnly } from "../middleware/auth.js";

const router = express.Router();
router.use(protect); // avant les routes : tout le fichier est protégé

router.get("/", getAlerts);
router.get("/:id", getAlert);
router.post("/", staffOnly, createAlert);
router.put("/:id", staffOnly, updateAlert);
router.delete("/:id", adminOnly, deleteAlert);

export default router;
