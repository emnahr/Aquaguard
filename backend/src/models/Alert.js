import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
  {
    buildingId: { type: mongoose.Schema.Types.ObjectId, ref: "Building", required: true },
    etage: { type: Number, default: null }, // null = alerte de bâtiment (SUPPLY_DROP)
    sensorId: { type: mongoose.Schema.Types.ObjectId, ref: "Sensor", required: true },
    type: {
      type: String,
      enum: ["SUPPLY_DROP", "WATER_CUT", "SUSPECT_RESTORE", "NIGHT_LEAK", "SENSOR_OFFLINE"],
      required: true,
    },
    severity: { type: String, enum: ["warning", "critical"], required: true },
    status: {
      type: String,
      enum: ["nouvelle", "prise_en_charge", "resolue"], // workflow humain
      default: "nouvelle",
    },
    conditionActive: { type: Boolean, default: true }, // état physique, distinct du statut
    title: { type: String, default: "", trim: true },
    details: { type: mongoose.Schema.Types.Mixed, default: {} }, // ex. { debit, ratio }
    openedAt: { type: Date, required: true },
    acknowledgedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    acknowledgedAt: { type: Date },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    resolvedAt: { type: Date },
    resolutionNote: { type: String, trim: true },
    escalatedAt: { type: Date },
  },
  { timestamps: true }
);

alertSchema.index({ buildingId: 1, status: 1, severity: 1, openedAt: -1 });
alertSchema.index({ sensorId: 1, type: 1, status: 1 });

export default mongoose.models.Alert || mongoose.model("Alert", alertSchema);