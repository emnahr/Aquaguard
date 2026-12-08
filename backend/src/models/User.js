import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true ,select: false}, // hash bcrypt, jamais le mot de passe en clair
    role: {
      type: String,
      enum: ["resident", "concierge", "admin"],
      default: "resident",
    },
    buildingId: { type: mongoose.Schema.Types.ObjectId, ref: "Building", required: true },
    etage: { type: Number }, // seulement pour un habitant
    actif: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", userSchema);
