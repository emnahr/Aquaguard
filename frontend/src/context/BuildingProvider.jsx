import { useReducer, useEffect, useMemo } from "react";
import { BuildingContext } from "./BuildingContext";
import { REGLAGES, ALERTES_HISTORIQUE } from "../data/seed";
import { evaluerPression, evaluerDebit, etatPression, etatDebit, baseAt } from "../engine/evaluate";
import { valeursScenario } from "../engine/scenarios";
import { titreAlerte, fmtHeure } from "../utils";

const MIN = 60000;
const PAS = 10000; // un relevé virtuel toutes les 10 s
const T0 = Date.UTC(2026, 10, 29, 0, 45); // 01:45 heure de Tunis
const CAPTEURS_FLOW = [1, 2, 3, 4];
const MAX_POINTS = 120;

const etatInitial = (vitesse = 3) => ({
  ts: T0,
  idx: 0,
  vitesse,
  scenario: null,
  fermes: {},
  detecteurs: { P0: etatPression(), F1: etatDebit(), F2: etatDebit(), F3: etatDebit(), F4: etatDebit() },
  dernier: { P0: REGLAGES.baseline[1], F1: 0, F2: 0, F3: 0, F4: 0 },
  serie: [],
  alertes: ALERTES_HISTORIQUE,
  compteur: 1,
  journal: [],
  derniereAlerte: null,
});

// Applique un évènement du moteur : une seule alerte ouverte par couple (capteur, type),
// silence de 15 min après résolution. status (humain) et conditionActive (physique) restent distincts.
function appliquer(etat, evt, sensorId, etage, ts) {
  const { alertes } = etat;
  const ouverte = alertes.find((a) => a.sensorId === sensorId && a.type === evt.alert && a.status !== "resolue");

  if (evt.type === "clear") {
    if (!ouverte || !ouverte.conditionActive) return etat;
    return {
      ...etat,
      alertes: alertes.map((a) => (a === ouverte ? { ...a, conditionActive: false } : a)),
      journal: [{ ts, texte: `${titreAlerte(evt.alert, etage)} : situation terminée` }, ...etat.journal].slice(0, 30),
    };
  }
  if (ouverte) {
    const monte = evt.severity === "critical" && ouverte.severity !== "critical";
    if (ouverte.conditionActive && !monte) return etat;
    return {
      ...etat,
      alertes: alertes.map((a) =>
        a === ouverte ? { ...a, conditionActive: true, severity: monte ? "critical" : a.severity, details: monte ? evt.details : a.details } : a
      ),
    };
  }
  const recente = alertes.find(
    (a) => a.sensorId === sensorId && a.type === evt.alert && a.status === "resolue" && ts - a.resolvedAt < REGLAGES.cooldownMinutes * MIN
  );
  if (recente) return etat;

  const id = "AG-" + String(etat.compteur).padStart(4, "0");
  const alerte = {
    id, etage, sensorId, type: evt.alert, severity: evt.severity, status: "nouvelle", conditionActive: true,
    openedAt: ts, acknowledgedBy: null, acknowledgedAt: null, resolvedAt: null, resolvedBy: null, resolutionNote: null,
    details: evt.details,
  };
  return {
    ...etat,
    alertes: [alerte, ...alertes],
    compteur: etat.compteur + 1,
    derniereAlerte: { id, ts },
    journal: [{ ts, texte: `${titreAlerte(evt.alert, etage)} : alerte ${id}` }, ...etat.journal].slice(0, 30),
  };
}

// Un relevé virtuel pour les 5 capteurs, passé dans le moteur (jamais d'alerte écrite à la main)
function lire(etat) {
  const ts = etat.ts + PAS;
  const idx = etat.idx + 1;
  const t = etat.scenario ? (ts - etat.scenario.debut) / MIN : null;
  const v = valeursScenario(etat.scenario?.nom ?? null, t, ts, idx, REGLAGES.baseline, etat.fermes);
  const base = baseAt(REGLAGES, ts);
  const pressionBasse = v.P0 / base < REGLAGES.supplyCriticalRatio;

  let suivant = { ...etat, ts, idx, dernier: v, detecteurs: { ...etat.detecteurs } };
  const rp = evaluerPression(etat.detecteurs.P0, { ts, value: v.P0 }, REGLAGES);
  suivant.detecteurs.P0 = rp.newState;
  rp.events.forEach((e) => (suivant = appliquer(suivant, e, "P0", null, ts)));

  const debits = CAPTEURS_FLOW.map((f) => v["F" + f]);
  CAPTEURS_FLOW.forEach((f, k) => {
    const autres = debits.filter((_, j) => j !== k);
    const moyenne = autres.reduce((a, b) => a + b, 0) / autres.length;
    const ctx = {
      pressionBasse,
      pression: v.P0,
      simultane: autres.filter((x) => x >= REGLAGES.suspectFlowLpm).length >= 2,
      ratio: moyenne > 0 ? debits[k] / moyenne : null,
    };
    const r = evaluerDebit(etat.detecteurs["F" + f], { ts, value: debits[k] }, REGLAGES, ctx);
    suivant.detecteurs["F" + f] = r.newState;
    r.events.forEach((e) => (suivant = appliquer(suivant, e, "F" + f, f, ts)));
  });

  const point = { ts, heure: fmtHeure(ts), ...v, base };
  suivant.serie = [...etat.serie, point].slice(-MAX_POINTS);
  return suivant;
}

function reducer(etat, a) {
  switch (a.type) {
    case "avancer": {
      let e = etat;
      for (let i = 0; i < a.n; i++) e = lire(e);
      return e;
    }
    case "prendre":
      return {
        ...etat,
        alertes: etat.alertes.map((x) =>
          x.id === a.id && x.status === "nouvelle" ? { ...x, status: "prise_en_charge", acknowledgedBy: a.par, acknowledgedAt: etat.ts } : x
        ),
      };
    case "resoudre": {
      const cible = etat.alertes.find((x) => x.id === a.id);
      if (!cible || cible.status === "resolue" || !a.note.trim()) return etat;
      return {
        ...etat,
        // le robinet de l'étage est fermé une fois l'incident traité
        fermes: cible.type === "SUSPECT_RESTORE" ? { ...etat.fermes, [cible.etage]: true } : etat.fermes,
        alertes: etat.alertes.map((x) =>
          x.id === a.id
            ? { ...x, status: "resolue", resolvedAt: etat.ts, resolvedBy: a.par, resolutionNote: a.note.trim(),
                acknowledgedBy: x.acknowledgedBy ?? a.par, acknowledgedAt: x.acknowledgedAt ?? etat.ts }
            : x
        ),
      };
    }
    case "scenario":
      return { ...etatInitial(etat.vitesse), scenario: { nom: a.nom, debut: T0 } };
    case "reset":
      return etatInitial(etat.vitesse);
    case "vitesse":
      return { ...etat, vitesse: a.valeur };
    default:
      return etat;
  }
}

export default function BuildingProvider({ children }) {
  const [etat, dispatch] = useReducer(reducer, undefined, () => etatInitial());
  const enScenario = etat.scenario !== null;
  const vitesse = etat.vitesse;

  // Boucle du simulateur : 2 lots par seconde ; en démo, plusieurs relevés virtuels par lot
  useEffect(() => {
    const id = setInterval(() => dispatch({ type: "avancer", n: enScenario ? vitesse : 1 }), 500);
    return () => clearInterval(id);
  }, [enScenario, vitesse]);

  const actions = useMemo(
    () => ({
      prendre: (id, par) => dispatch({ type: "prendre", id, par }),
      resoudre: (id, par, note) => dispatch({ type: "resoudre", id, par, note }),
      lancer: (nom) => dispatch({ type: "scenario", nom }),
      reinitialiser: () => dispatch({ type: "reset" }),
      regler: (valeur) => dispatch({ type: "vitesse", valeur }),
    }),
    []
  );
  const valeur = useMemo(() => ({ etat, ...actions }), [etat, actions]);
  return <BuildingContext.Provider value={valeur}>{children}</BuildingContext.Provider>;
}
