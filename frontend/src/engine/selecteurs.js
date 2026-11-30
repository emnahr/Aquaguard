import { REGLAGES } from "../data/seed.js";
import { baseAt } from "./evaluate.js";

// État du bâtiment (équivalent de GET /api/building)
export function etatBatiment(etat) {
  const pression = etat.dernier.P0;
  const base = baseAt(REGLAGES, etat.ts);
  const actives = etat.alertes.filter((a) => a.status !== "resolue");
  return {
    alimentation: { pression, base, ratio: pression / base, mode: etat.detecteurs.P0.mode },
    etages: [1, 2, 3, 4].map((n) => ({
      n,
      debit: etat.dernier["F" + n],
      mode: etat.detecteurs["F" + n].mode,
      alertes: actives.filter((a) => a.etage === n).length,
    })),
    actives,
  };
}
