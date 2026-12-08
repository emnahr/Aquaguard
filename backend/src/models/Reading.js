import mongoose from "mongoose";

// ~43 000 relevés par jour : pas de timestamps automatiques, seulement ts (l'heure du relevé)
const readingSchema = new mongoose.Schema(
  {
    sensorId: { type: mongoose.Schema.Types.ObjectId, ref: "Sensor", required: true },
    buildingId: { type: mongoose.Schema.Types.ObjectId, ref: "Building", required: true },
    ts: { type: Date, required: true },
    value: { type: Number, required: true }, // L/min (débit) ou bar (pression), selon le capteur
  },
  { versionKey: false }
);

readingSchema.index({ sensorId: 1, ts: -1 });
readingSchema.index({ ts: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 }); // conservés 30 jours

export default mongoose.models.Reading || mongoose.model("Reading", readingSchema);
