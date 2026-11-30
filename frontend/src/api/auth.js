import { MODE_MOCK, requete } from "./client.js";
import { BATIMENT } from "../data/seed.js";

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
// le mot de passe ne sort jamais du "serveur"
const publique = (u) => {
  const copie = { ...u };
  delete copie.mdp;
  return copie;
};

// Mode simulé : `utilisateurs` joue le rôle de la collection users.
export async function connexion(utilisateurs, email, mdp) {
  if (!MODE_MOCK) return (await requete("/api/auth/login", { method: "POST", corps: { email, mdp } })).user;
  await attendre(400);
  const u = utilisateurs.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
  if (!u || u.mdp !== mdp) throw new Error("E-mail ou mot de passe incorrect.");
  if (!u.actif) throw new Error("Ce compte est désactivé.");
  return publique(u);
}

export async function inscription(utilisateurs, { nom, email, mdp, code, etage }) {
  if (!MODE_MOCK) return (await requete("/api/auth/register", { method: "POST", corps: { nom, email, mdp, code, etage } })).user;
  await attendre(400);
  if (code.trim() !== BATIMENT.codeInvitation) throw new Error("Code d’invitation invalide.");
  if (utilisateurs.some((x) => x.email.toLowerCase() === email.trim().toLowerCase())) throw new Error("Cet e-mail est déjà utilisé.");
  // Rôle imposé à « resident » : jamais lu depuis le formulaire (CDC §3.3)
  return { id: "u" + Date.now(), nom: nom.trim(), email: email.trim(), mdp, role: "resident", etage: Number(etage), actif: true };
}
