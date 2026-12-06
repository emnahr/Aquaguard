import express from "express";
import { ingest } from "../controllers/ingest.controller.js";

const router = express.Router();
// Pas de protect (JWT) ici : le capteur s'authentifie avec sa clé x-api-key, vérifiée dans le contrôleur
router.post("/", ingest);

export default router;