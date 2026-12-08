import mongoose from "mongoose";

const buildingSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    timezone: { type: String, default: "Africa/Tunis" },
    etages: { type: Number, required: true, min: 1 },
    inviteCode: { type: String, required: true, unique: true, trim: true },
    settings: {
      baseline: { type: [Number], default: [] }, // 24 valeurs : pression normale par heure
      heuresCalmes: {
        debut: { type: Number, default: 1 },
        fin: { type: Number, default: 5 },
      },
      cutThresholdLpm: { type: Number, default: 0.05 },
      cutMinMinutes: { type: Number, default: 10 },
      suspectFlowLpm: { type: Number, default: 4 },
      suspectMinMinutes: { type: Number, default: 5 },
      restoreWatchMinutes: { type: Number, default: 30 },
      supplyDropRatio: { type: Number, default: 0.7 },
      supplyDropMinMinutes: { type: Number, default: 3 },
      supplyCriticalRatio: { type: Number, default: 0.3 },
      supplyOkRatio: { type: Number, default: 0.85 },
      supplyOkMinutes: { type: Number, default: 2 },
      leakMinFlowLpm: { type: Number, default: 0.5 },
      leakWindowMinutes: { type: Number, default: 60 },
      offlineFactor: { type: Number, default: 3 },
      cooldownMinutes: { type: Number, default: 15 },
    },
  },
  { timestamps: true }
);

export default mongoose.models.Building || mongoose.model("Building", buildingSchema);