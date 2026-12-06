import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { BuildingContext } from "./BuildingContext";
import useAuth from "../hooks/useAuth";
import { requete } from "../api/client";

const INTERVALLE = 3000; // rafraîchissement régulier (setInterval), comme la bannière du TP2

// Valeur de départ : les pages peuvent s'afficher avant la première réponse du serveur
const VIDE = {
  ts: Date.now(),
  alertes: [],
  derniereAlerte: null,
  detecteurs: { P0: { mode: "NORMAL" }, F1: { mode: "NORMAL" }, F2: { mode: "NORMAL" }, F3: { mode: "NORMAL" }, F4: { mode: "NORMAL" } },
  dernier: {},
  serie: [],
  b: { alimentation: { pression: 0, base: 0, ratio: 0, mode: "NORMAL" }, etages: [], actives: [] },
};

const ms = (d) => (d ? new Date(d).getTime() : null);

// Le serveur renvoie _id, des dates ISO et des utilisateurs peuplés ; les composants attendent id, des ms et des noms
const adapter = (a) => ({
  ...a,
  id: a._id,
  openedAt: ms(a.openedAt),
  acknowledgedAt: ms(a.acknowledgedAt),
  resolvedAt: ms(a.resolvedAt),
  acknowledgedBy: a.acknowledgedBy?.nom ?? null,
  resolvedBy: a.resolvedBy?.nom ?? null,
});

export default function BuildingProvider({ children }) {
  const { user } = useAuth();
  const [etat, setEtat] = useState(VIDE);
  const connues = useRef(null); // ids déjà vus : sert à détecter une NOUVELLE alerte

  const charger = useCallback(async () => {
    try {
      const [bat, al] = await Promise.all([requete("/api/building"), requete("/api/alerts")]);
      const alertes = al.alerts.map(adapter);

      let derniere = null;
      if (connues.current) derniere = alertes.find((a) => !connues.current.has(a.id)) ?? null;
      connues.current = new Set(alertes.map((a) => a.id));

      const dernier = { P0: bat.alimentation.pression };
      const detecteurs = { P0: { mode: bat.alimentation.mode } };
      for (const e of bat.etages) {
        dernier["F" + e.etage] = e.debit;
        detecteurs["F" + e.etage] = { mode: e.mode };
      }
      const maintenant = Date.now();
      const point = {
        heure: new Date(maintenant).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        ...dernier,
        base: bat.alimentation.base,
      };

      setEtat((p) => ({
        ts: maintenant,
        alertes,
        derniereAlerte: derniere ? { id: derniere.id } : p.derniereAlerte,
        detecteurs: { ...VIDE.detecteurs, ...detecteurs },
        dernier,
        serie: [...p.serie, point].slice(-60), // les 60 derniers points
        b: {
          alimentation: bat.alimentation,
          etages: bat.etages.map((e) => ({ n: e.etage, debit: e.debit, mode: e.mode, alertes: e.alertes })),
          actives: alertes.filter((a) => a.status !== "resolue"),
        },
      }));
    } catch {
      /* serveur injoignable ou token expiré : on réessaie au prochain tour */
    }
  }, []);

  useEffect(() => {
    if (!user) {
      connues.current = null;
      setEtat(VIDE);
      return;
    }
    charger();
    const id = setInterval(charger, INTERVALLE);
    return () => clearInterval(id); // nettoyage, comme dans la bannière du TP2
  }, [user, charger]);

  // PUT /api/alerts/:id : l'utilisateur vient du token, jamais du corps de la requête
  const prendre = useCallback(
    async (id) => {
      await requete(`/api/alerts/${id}`, { method: "PUT", corps: { status: "prise_en_charge" } });
      await charger();
    },
    [charger]
  );
  const resoudre = useCallback(
    async (id, note) => {
      await requete(`/api/alerts/${id}`, { method: "PUT", corps: { status: "resolue", resolutionNote: note } });
      await charger();
    },
    [charger]
  );

  const valeur = useMemo(() => ({ etat, prendre, resoudre }), [etat, prendre, resoudre]);
  return <BuildingContext.Provider value={valeur}>{children}</BuildingContext.Provider>;
}