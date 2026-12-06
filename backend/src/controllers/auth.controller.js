import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Building from "../models/Building.js";

const ROLES = ["resident", "concierge", "admin"];

const makeToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role, buildingId: user.buildingId, etage: user.etage },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

const publicUser = (u) => ({
  id: u._id, nom: u.nom, email: u.email, role: u.role, etage: u.etage, buildingId: u.buildingId,
});

export const signup = async (req, res) => {
  try {
    const { nom, email, password, code, etage, role } = req.body;
    if (!nom || !email || !password || !code)
      return res.status(400).json({ message: "Tous les champs sont obligatoires." });

    if (role && role !== "resident" && process.env.ALLOW_ADMIN_SIGNUP !== "true")
      return res.status(403).json({ message: "L’inscription admin est désactivée." });

    const building = await Building.findOne({ inviteCode: String(code).trim() });
    if (!building) return res.status(400).json({ message: "Code d’invitation invalide." });

    const finalRole = ROLES.includes(role) ? role : "resident";
    if (finalRole === "resident" && !(Number(etage) >= 1 && Number(etage) <= building.etages))
      return res.status(400).json({ message: "Étage invalide." });

    if (await User.findOne({ email: email.toLowerCase() }))
      return res.status(409).json({ message: "Cet e-mail est déjà utilisé." });

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      nom, email, password: hash, role: finalRole, buildingId: building._id,
      etage: finalRole === "resident" ? Number(etage) : undefined,
    });
    res.status(201).json({ token: makeToken(user), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Tous les champs sont obligatoires." });

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: "E-mail ou mot de passe incorrect." });
    if (!user.actif) return res.status(403).json({ message: "Ce compte est désactivé." });

    res.json({ token: makeToken(user), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};