// Remplit la base : bâtiment, 5 capteurs, comptes de démo, alerte historique.
// Usage : npm run seed   (EFFACE les 5 collections : développement uniquement)
import "dotenv/config";
import fs from "fs";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Building from "./models/Building.js";
import Sensor from "./models/Sensor.js";
import User from "./models/User.js";
import Alert from "./models/Alert.js";
import Reading from "./models/Reading.js";
import { BATIMENT, REGLAGES, CAPTEURS, UTILISATEURS, ALERTES_HISTORIQUE } from "./data/seed.js";
import { hashKey } from "./controllers/ingest.controller.js";

await mongoose.connect(process.env.MONGO_URI);
await Promise.all([Building, Sensor, User, Alert, Reading].map((M) => M.deleteMany({})));

const batiment = await Building.create({
  nom: BATIMENT.nom,
  timezone: BATIMENT.timezone,
  etages: BATIMENT.etages,
  inviteCode: BATIMENT.codeInvitation,
  settings: REGLAGES,
});

// Clés de capteurs : montrées UNE seule fois, seul le hash SHA-256 est en base
const cles = {};
const capteurs = {};
for (const c of CAPTEURS) {
  const cle = "ag_" + crypto.randomBytes(24).toString("hex");
  cles[c.id] = cle;
  capteurs[c.id] = await Sensor.create({
    buildingId: batiment._id, type: c.type, zone: c.zone, etage: c.etage ?? undefined,
    label: c.label, apiKeyHash: hashKey(cle),
  });
}
fs.writeFileSync(new URL("../.sensor-keys.json", import.meta.url), JSON.stringify(cles, null, 2));

const comptes = {};
for (const u of UTILISATEURS) {
  comptes[u.nom] = await User.create({
    nom: u.nom, email: u.email, password: await bcrypt.hash(u.mdp, 10), role: u.role,
    buildingId: batiment._id, etage: u.etage ?? undefined, actif: u.actif,
  });
}

for (const a of ALERTES_HISTORIQUE) {
  await Alert.create({
    buildingId: batiment._id, etage: a.etage, sensorId: capteurs[a.sensorId]._id, type: a.type,
    severity: a.severity, status: a.status, conditionActive: a.conditionActive, details: a.details,
    title: "Coupure générale du 27 novembre",
    openedAt: new Date(a.openedAt), acknowledgedBy: comptes[a.acknowledgedBy]._id,
    acknowledgedAt: new Date(a.acknowledgedAt), resolvedBy: comptes[a.resolvedBy]._id,
    resolvedAt: new Date(a.resolvedAt), resolutionNote: a.resolutionNote,
  });
}

console.log("Seed terminé.");
console.log(`Code d'invitation : ${BATIMENT.codeInvitation}`);
console.log("Comptes : admin@aquaguard.tn / Admin123!, concierge@aquaguard.tn / Concierge123!, habitant3@aquaguard.tn / Habitant123!");
console.log("Clés de capteurs écrites dans .sensor-keys.json (ignoré par git).");
await mongoose.disconnect();
