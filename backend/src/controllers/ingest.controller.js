import crypto from "crypto";
import Sensor from "../models/Sensor.js";
import Reading from "../models/Reading.js";
import Building from "../models/Building.js";
import Alert from "../models/Alert.js";
import { evaluerPression, evaluerDebit, etatPression, etatDebit, baseAt } from "../engine/evaluate.js";

const MIN = 60000;
const MAX_LOT = 100;
const BORNES = { flow: [0, 200], pressure: [0, 10] }; // L/min, bar

const TITRES = {
  SUPPLY_DROP: () => "Baisse d’alimentation en eau",
  WATER_CUT: (e) => `Coupure d’eau · étage ${e}`,
  SUSPECT_RESTORE: (e) => `Retour d’eau suspect · étage ${e}`,
  NIGHT_LEAK: (e) => `Fuite nocturne · étage ${e}`,
  SENSOR_OFFLINE: () => "Capteur hors ligne",
};

export const hashKey = (cle) => crypto.createHash("sha256").update(cle).digest("hex");

// Une seule alerte ouverte par (capteur, type) ; silence après résolution (cooldown)
async function appliquer(evt, capteur, ts, settings) {
  const ouverte = await Alert.findOne({ sensorId: capteur._id, type: evt.alert, status: { $ne: "resolue" } });

  if (evt.type === "clear") {
    if (ouverte && ouverte.conditionActive) {
      ouverte.conditionActive = false;
      await ouverte.save();
    }
    return;
  }
  if (ouverte) {
    const monte = evt.severity === "critical" && ouverte.severity !== "critical";
    if (!ouverte.conditionActive || monte) {
      ouverte.conditionActive = true;
      if (monte) {
        ouverte.severity = "critical";
        ouverte.details = evt.details;
      }
      await ouverte.save();
    }
    return;
  }
  const recente = await Alert.findOne({
    sensorId: capteur._id,
    type: evt.alert,
    status: "resolue",
    resolvedAt: { $gt: new Date(ts - settings.cooldownMinutes * MIN) },
  });
  if (recente) return;

  const etage = capteur.etage ?? null;
  await Alert.create({
    buildingId: capteur.buildingId,
    etage,
    sensorId: capteur._id,
    type: evt.alert,
    severity: evt.severity,
    title: TITRES[evt.alert](etage),
    details: evt.details,
    openedAt: new Date(ts),
  });
}

// POST /api/ingest — authentifié par la clé du capteur (en-tête x-api-key), pas par JWT
export const ingest = async (req, res) => {
  try {
    const cle = req.headers["x-api-key"];
    if (!cle) return res.status(401).json({ message: "Clé de capteur manquante." });
    const capteur = await Sensor.findOne({ apiKeyHash: hashKey(String(cle)) }).lean();
    if (!capteur) return res.status(401).json({ message: "Clé de capteur invalide." });

    const { readings } = req.body;
    if (!Array.isArray(readings) || readings.length === 0 || readings.length > MAX_LOT)
      return res.status(400).json({ message: `Envoyez entre 1 et ${MAX_LOT} relevés.` });

    const [min, max] = BORNES[capteur.type];
    const limite = Date.now() + 5 * MIN;
    const releves = [];
    for (const r of readings) {
      const ts = new Date(r?.ts).getTime();
      if (!Number.isFinite(ts) || ts > limite) return res.status(400).json({ message: "Horodatage invalide." });
      if (typeof r.value !== "number" || !Number.isFinite(r.value) || r.value < min || r.value > max)
        return res.status(400).json({ message: "Valeur invalide." });
      releves.push({ ts, value: r.value });
    }
    releves.sort((a, b) => a.ts - b.ts);

    await Reading.insertMany(
      releves.map((r) => ({ sensorId: capteur._id, buildingId: capteur.buildingId, ts: new Date(r.ts), value: r.value }))
    );

    // Moteur de détection (fonctions pures) : l'alerte est calculée, jamais écrite à la main
    const batiment = await Building.findById(capteur.buildingId).lean();
    const s = batiment.settings;
    const initial = capteur.type === "pressure" ? etatPression() : etatDebit();
    let etat = Object.keys(capteur.detectorState || {}).length ? capteur.detectorState : initial;

    // contexte pour le débit : dernières valeurs des autres capteurs
    let ctx = {};
    if (capteur.type === "flow") {
      const autres = await Sensor.find({ buildingId: capteur.buildingId, _id: { $ne: capteur._id } }).lean();
      const dernier = async (cap) => (await Reading.findOne({ sensorId: cap._id }).sort({ ts: -1 }).lean())?.value;
      const entree = autres.find((c) => c.zone === "entree");
      const debitsAutres = (await Promise.all(autres.filter((c) => c.zone === "etage").map(dernier))).filter((v) => v != null);
      const pression = entree ? await dernier(entree) : undefined;
      ctx.simultane = debitsAutres.filter((x) => x >= s.suspectFlowLpm).length >= 2;
      ctx.pression = pression;
    }

    for (const r of releves) {
      let res_;
      if (capteur.type === "pressure") {
        res_ = evaluerPression(etat, r, s);
      } else {
        const base = baseAt(s, r.ts);
        const c = { ...ctx, pressionBasse: ctx.pression != null && base ? ctx.pression / base < s.supplyCriticalRatio : false };
        res_ = evaluerDebit(etat, r, s, c);
      }
      etat = res_.newState;
      for (const evt of res_.events) await appliquer(evt, capteur, r.ts, s);
    }

    await Sensor.updateOne(
      { _id: capteur._id },
      { $set: { detectorState: etat, lastReadingTs: new Date(releves.at(-1).ts), status: "online" } }
    );
    res.status(202).json({ accepted: releves.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};
