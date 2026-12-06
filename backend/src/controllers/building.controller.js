import Building from "../models/Building.js";
import Sensor from "../models/Sensor.js";
import Reading from "../models/Reading.js";
import Alert from "../models/Alert.js";
import { baseAt } from "../engine/evaluate.js";

// État du bâtiment : alimentation (pression) + un bloc par étage. Lecture seule.
export const getBuilding = async (req, res) => {
  try {
    const b = await Building.findById(req.user.buildingId).lean();
    if (!b) return res.status(404).json({ message: "Bâtiment introuvable." });

    const capteurs = await Sensor.find({ buildingId: b._id }).lean();
    const derniers = await Promise.all(capteurs.map((s) => Reading.findOne({ sensorId: s._id }).sort({ ts: -1 }).lean()));
    const lecture = new Map(capteurs.map((s, i) => [String(s._id), derniers[i]]));

    const actives = await Alert.find({ buildingId: b._id, status: { $ne: "resolue" } }).lean();

    const entree = capteurs.find((s) => s.zone === "entree");
    const rp = entree ? lecture.get(String(entree._id)) : null;
    const base = rp ? baseAt(b.settings, rp.ts) ?? null : null;

    let etages = capteurs
      .filter((s) => s.zone === "etage")
      .sort((x, y) => x.etage - y.etage)
      .map((s) => ({
        etage: s.etage,
        debit: lecture.get(String(s._id))?.value ?? null,
        mode: s.detectorState?.mode ?? "NORMAL",
        capteur: s.status,
        alertes: actives.filter((a) => a.etage === s.etage).length,
      }));
    // un habitant ne voit que son étage
    if (req.user.role === "resident") etages = etages.filter((e) => e.etage === req.user.etage);

    res.json({
      building: { id: b._id, nom: b.nom, etages: b.etages },
      alimentation: {
        pression: rp?.value ?? null,
        base,
        ratio: rp && base ? rp.value / base : null,
        mode: entree?.detectorState?.mode ?? "NORMAL",
        capteur: entree?.status ?? null,
      },
      etages,
      alertesBatiment: actives.filter((a) => a.etage === null).length,
    });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};


export const getSeries = async (req, res) => {
  try {
    const n = Math.min(Math.max(parseInt(req.query.n) || 240, 1), 500);
    const b = await Building.findById(req.user.buildingId).lean();
    if (!b) return res.status(404).json({ message: "Bâtiment introuvable." });

    let capteurs = await Sensor.find({ buildingId: b._id }).lean();
    if (req.user.role === "resident")
      capteurs = capteurs.filter((s) => s.zone === "entree" || s.etage === req.user.etage);

    const lignes = new Map();
    await Promise.all(
      capteurs.map(async (s) => {
        const cle = s.zone === "entree" ? "P0" : "F" + s.etage;
        const rels = await Reading.find({ sensorId: s._id }).sort({ ts: -1 }).limit(n).lean();
        for (const r of rels) {
          const t = new Date(r.ts).getTime();
          if (!lignes.has(t)) lignes.set(t, { ts: t, base: baseAt(b.settings, t) ?? null });
          lignes.get(t)[cle] = r.value;
        }
      })
    );
    const serie = [...lignes.values()].sort((x, y) => x.ts - y.ts).slice(-n);
    res.json({ serie });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};