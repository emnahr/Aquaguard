import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.split(" ")[1] : null;
  if (!token) return res.status(401).json({ message: "Non autorisé : token manquant." });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Token invalide ou expiré." });
  }
};

export const adminOnly = (req, res, next) =>
  req.user.role !== "admin"
    ? res.status(403).json({ message: "Accès réservé aux administrateurs." })
    : next();

// Extension du TP4 : concierge et admin (un habitant est en lecture seule)
export const staffOnly = (req, res, next) =>
  req.user.role === "resident"
    ? res.status(403).json({ message: "Accès réservé au personnel." })
    : next();
