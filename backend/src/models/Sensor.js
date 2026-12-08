import mongoose from "mongoose";

const sensorSchema = new mongoose.Schema(
  {
    buildingId: { type: mongoose.Schema.Types.ObjectId, ref: "Building", required: true },
    type: { type: String, enum: ["flow", "pressure"], required: true },
    zone: { type: String, enum: ["entree", "etage"], required: true },
    etage: { type: Number }, // vide pour le capteur d'entrée
    label: { type: String, required: true, trim: true },
    apiKeyHash: { type: String, required: true, unique: true }, // la clé en clair n'est montrée qu'une fois
    isSimulated: { type: Boolean, default: true },
    status: { type: String, enum: ["online", "offline"], default: "online" },
    lastReadingTs: { type: Date },
    // état du moteur (mode, lowSince, ...) : persisté pour survivre à un redémarrage
    detectorState: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.models.Sensor || mongoose.model("Sensor", sensorSchema);
