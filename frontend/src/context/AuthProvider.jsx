import { useState, useCallback, useMemo } from "react";
import { AuthContext } from "./AuthContext";
import { UTILISATEURS } from "../data/seed";
import { connexion as apiConnexion, inscription as apiInscription } from "../api/auth";

const CLE = "aquaguard-session";
const publique = (u) => {
  const copie = { ...u };
  delete copie.mdp;
  return copie;
};

export default function AuthProvider({ children }) {
  const [utilisateurs, setUtilisateurs] = useState(UTILISATEURS);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(CLE));
    } catch {
      return null;
    }
  });

  const ouvrir = useCallback((u) => {
    setUser(u);
    try {
      sessionStorage.setItem(CLE, JSON.stringify(u));
    } catch {
      /* stockage indisponible : la session reste en mémoire */
    }
  }, []);

  const connexion = useCallback(async (email, mdp) => ouvrir(await apiConnexion(utilisateurs, email, mdp)), [utilisateurs, ouvrir]);

  const inscription = useCallback(
    async (donnees) => {
      const nouveau = await apiInscription(utilisateurs, donnees);
      setUtilisateurs((l) => [...l, nouveau]);
      ouvrir(publique(nouveau));
    },
    [utilisateurs, ouvrir]
  );

  const deconnexion = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem(CLE);
  }, []);

  // F4 : changement de rôle avec garde-fou sur le dernier admin
  const changerRole = useCallback(
    (id, role) => {
      const cible = utilisateurs.find((u) => u.id === id);
      const admins = utilisateurs.filter((u) => u.role === "admin" && u.actif);
      if (cible.role === "admin" && role !== "admin" && admins.length <= 1) {
        return { ok: false, erreur: "Impossible : c’est le dernier administrateur." };
      }
      setUtilisateurs((l) => l.map((u) => (u.id === id ? { ...u, role, etage: role === "resident" ? u.etage ?? 1 : null } : u)));
      return { ok: true };
    },
    [utilisateurs]
  );

  const valeur = useMemo(
    () => ({ user, utilisateurs: utilisateurs.map(publique), connexion, inscription, deconnexion, changerRole }),
    [user, utilisateurs, connexion, inscription, deconnexion, changerRole]
  );
  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}
