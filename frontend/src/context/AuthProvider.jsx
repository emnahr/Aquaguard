import { useState, useCallback, useMemo } from "react";
import { AuthContext } from "./AuthContext";
import { connexion as apiConnexion, inscription as apiInscription } from "../api/auth";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const ouvrir = useCallback((u) => {
    setUser(u);
    localStorage.setItem("user", JSON.stringify(u));
  }, []);

  const connexion = useCallback(async (email, mdp) => ouvrir(await apiConnexion(email, mdp)), [ouvrir]);
  const inscription = useCallback(async (donnees) => ouvrir(await apiInscription(donnees)), [ouvrir]);

  const deconnexion = useCallback(() => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  }, []);

  const valeur = useMemo(() => ({ user, connexion, inscription, deconnexion }), [user, connexion, inscription, deconnexion]);
  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}