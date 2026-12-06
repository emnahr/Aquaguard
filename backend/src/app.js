import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth.routes.js";
import alertRoutes from "./routes/alert.routes.js";
import userRoutes from "./routes/user.routes.js";
import buildingRoutes from "./routes/building.routes.js";
import ingestRoutes from "./routes/ingest.routes.js";

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    uptime: Math.round(process.uptime()),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/users", userRoutes);
app.use("/api/building", buildingRoutes);
app.use("/api/ingest", ingestRoutes);

// Route inconnue (après toutes les routes)
app.use((req, res) => {
  res.status(404).json({ message: "Route introuvable." });
});

// Gestionnaire d'erreurs central : toujours en dernier, avec ses 4 paramètres
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ message: "JSON invalide." });
  if (err.type === "entity.too.large") return res.status(413).json({ message: "Requête trop volumineuse." });
  if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
  if (err.name === "CastError") return res.status(400).json({ message: "Identifiant invalide." });
  if (err.code === 11000) return res.status(409).json({ message: "Valeur déjà utilisée." });
  console.error(err);
  res.status(500).json({ message: "Erreur serveur." });
});

export default app;
