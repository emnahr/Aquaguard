import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Building from "../models/Building.js";

const ROLES = ["resident", "concierge", "admin"];

// Un admin ne gère que les comptes de son bâtiment (même logique que `owner` au TP4)
const scope = (user) => ({ buildingId: user.buildingId });

const autresAdminsActifs = (batimentId, exceptId) =>
  User.countDocuments({ buildingId: batimentId, role: "admin", actif: true, _id: { $ne: exceptId } });

const etageValide = async (buildingId, etage) => {
  const b = await Building.findById(buildingId);
  const n = Number(etage);
  return b && Number.isInteger(n) && n >= 1 && n <= b.etages ? n : null;
};

export const getUsers = async (req, res) => {
  try {
    const users = await User.find(scope(req.user)).sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

export const getUser = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Identifiant invalide." });
    const user = await User.findOne({ _id: req.params.id, ...scope(req.user) });
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable." });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// CREATE : l'admin crée un concierge, un autre admin ou un habitant
export const createUser = async (req, res) => {
  try {
    const { nom, email, password, role, etage } = req.body;
    if (!nom || !email || !password || !role)
      return res.status(400).json({ message: "Tous les champs sont obligatoires." });
    if (!ROLES.includes(role)) return res.status(400).json({ message: "Rôle invalide." });

    let numEtage;
    if (role === "resident") {
      numEtage = await etageValide(req.user.buildingId, etage);
      if (!numEtage) return res.status(400).json({ message: "Étage invalide." });
    }
    if (await User.findOne({ email: String(email).toLowerCase() }))
      return res.status(409).json({ message: "Cet e-mail est déjà utilisé." });

    const user = await User.create({
      nom, email, password: await bcrypt.hash(password, 10), role,
      buildingId: req.user.buildingId, etage: numEtage,
    });
    // select:false ne protège pas un document qu'on vient de créer : on retire le hash à la main
    const sortie = user.toObject();
    delete sortie.password;
    res.status(201).json({ user: sortie });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// UPDATE : rôle, activation, étage, nom
export const updateUser = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Identifiant invalide." });
    const { role, actif, etage, nom } = req.body;
    if (role !== undefined && !ROLES.includes(role)) return res.status(400).json({ message: "Rôle invalide." });
    if (actif !== undefined && typeof actif !== "boolean")
      return res.status(400).json({ message: "Valeur invalide pour actif." });
    if (nom !== undefined && !String(nom).trim()) return res.status(400).json({ message: "Le nom est obligatoire." });

    const user = await User.findOne({ _id: req.params.id, ...scope(req.user) });
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable." });

    // garde-fou : on ne retire jamais le dernier administrateur actif
    const perdAdmin = user.role === "admin" && ((role && role !== "admin") || actif === false);
    if (perdAdmin && (await autresAdminsActifs(user.buildingId, user._id)) === 0)
      return res.status(409).json({ message: "Impossible : c’est le dernier administrateur." });

    const nouveauRole = role ?? user.role;
    if (nouveauRole === "resident") {
      const n = await etageValide(user.buildingId, etage ?? user.etage);
      if (!n) return res.status(400).json({ message: "Étage invalide." });
      user.etage = n;
    } else {
      user.etage = undefined;
    }
    user.role = nouveauRole;
    if (actif !== undefined) user.actif = actif;
    if (nom !== undefined) user.nom = String(nom).trim();
    await user.save();
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

export const deleteUser = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Identifiant invalide." });
    if (req.params.id === String(req.user.id))
      return res.status(400).json({ message: "Vous ne pouvez pas supprimer votre propre compte." });
    const user = await User.findOne({ _id: req.params.id, ...scope(req.user) });
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable." });
    if (user.role === "admin" && (await autresAdminsActifs(user.buildingId, user._id)) === 0)
      return res.status(409).json({ message: "Impossible : c’est le dernier administrateur." });
    await user.deleteOne();
    res.json({ message: "Utilisateur supprimé." });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};
