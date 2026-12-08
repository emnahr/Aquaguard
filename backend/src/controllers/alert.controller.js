import mongoose from "mongoose";
import Alert from "../models/Alert.js";
import Sensor from "../models/Sensor.js";
import Building from "../models/Building.js";

const TYPES = ["SUPPLY_DROP", "WATER_CUT", "SUSPECT_RESTORE", "NIGHT_LEAK", "SENSOR_OFFLINE"];
const SEVERITIES = ["warning", "critical"];
const STATUTS = ["nouvelle", "prise_en_charge", "resolue"];

// Équivalent du filtre `owner: req.user.id` du TP4 :
// - toujours le bâtiment du token ;
// - un habitant ne voit que son étage et les alertes de bâtiment (etage null).
const scope = (user) => {
  const f = { buildingId: user.buildingId };
  if (user.role === "resident") f.$or = [{ etage: user.etage }, { etage: null }];
  return f;
};

const peupler = (q) => q.populate("acknowledgedBy resolvedBy", "nom");

// READ (liste)
export const getAlerts = async (req, res) => {
  try {
    const filtre = scope(req.user);
    const { status } = req.query;
    if (status !== undefined) {
      if (!STATUTS.includes(status)) return res.status(400).json({ message: "Statut invalide." });
      filtre.status = status;
    }
    const alerts = await peupler(Alert.find(filtre).sort({ openedAt: -1 }));
    res.json({ alerts });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// READ (un)
export const getAlert = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Identifiant invalide." });
    const alert = await peupler(Alert.findOne({ _id: req.params.id, ...scope(req.user) }));
    if (!alert) return res.status(404).json({ message: "Alerte introuvable." });
    res.json({ alert });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// CREATE (concierge / admin) : alerte manuelle, rattachée au bon capteur
export const createAlert = async (req, res) => {
  try {
    const { type, severity = "warning", etage, title } = req.body;
    if (!type) return res.status(400).json({ message: "Le type est obligatoire." });
    if (!TYPES.includes(type)) return res.status(400).json({ message: "Type invalide." });
    if (!SEVERITIES.includes(severity)) return res.status(400).json({ message: "Sévérité invalide." });

    const batiment = await Building.findById(req.user.buildingId);
    if (!batiment) return res.status(404).json({ message: "Bâtiment introuvable." });

    // SUPPLY_DROP concerne le bâtiment (capteur d'entrée) ; les autres, un étage
    let numEtage = null;
    if (type !== "SUPPLY_DROP") {
      numEtage = Number(etage);
      if (!Number.isInteger(numEtage) || numEtage < 1 || numEtage > batiment.etages)
        return res.status(400).json({ message: "Étage invalide." });
    }
    const capteur = await Sensor.findOne(
      numEtage === null
        ? { buildingId: batiment._id, zone: "entree" }
        : { buildingId: batiment._id, zone: "etage", etage: numEtage }
    );
    if (!capteur) return res.status(404).json({ message: "Capteur introuvable." });

    // une seule alerte ouverte par couple (capteur, type)
    const doublon = await Alert.findOne({ sensorId: capteur._id, type, status: { $ne: "resolue" } });
    if (doublon) return res.status(409).json({ message: "Une alerte ouverte existe déjà." });

    const alert = await Alert.create({
      buildingId: batiment._id,
      etage: numEtage,
      sensorId: capteur._id,
      type,
      severity,
      title: title || "",
      details: { manuelle: true },
      openedAt: new Date(),
    });
    res.status(201).json({ alert });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// UPDATE (concierge / admin) : prise en charge, puis résolution avec note obligatoire
export const updateAlert = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Identifiant invalide." });
    const { status, resolutionNote } = req.body;
    if (!["prise_en_charge", "resolue"].includes(status))
      return res.status(400).json({ message: "Statut invalide." });
    const note = typeof resolutionNote === "string" ? resolutionNote.trim() : "";
    if (status === "resolue" && !note)
      return res.status(400).json({ message: "La note de résolution est obligatoire." });

    const alert = await Alert.findOne({ _id: req.params.id, ...scope(req.user) });
    if (!alert) return res.status(404).json({ message: "Alerte introuvable." });
    if (alert.status === "resolue") return res.status(409).json({ message: "Alerte déjà résolue." });
    if (status === "prise_en_charge" && alert.status === "prise_en_charge")
      return res.status(409).json({ message: "Alerte déjà prise en charge." });

    const maintenant = new Date();
    if (!alert.acknowledgedBy) {
      alert.acknowledgedBy = req.user.id; // l'utilisateur vient du token, jamais du corps
      alert.acknowledgedAt = maintenant;
    }
    alert.status = status;
    if (status === "resolue") {
      alert.resolvedBy = req.user.id;
      alert.resolvedAt = maintenant;
      alert.resolutionNote = note;
    }
    await alert.save();
    res.json({ alert: await peupler(Alert.findById(alert._id)) });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// DELETE (admin)
export const deleteAlert = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Identifiant invalide." });
    const alert = await Alert.findOneAndDelete({ _id: req.params.id, buildingId: req.user.buildingId });
    if (!alert) return res.status(404).json({ message: "Alerte introuvable." });
    res.json({ message: "Alerte supprimée." });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};
