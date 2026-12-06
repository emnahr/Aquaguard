// Générateur de courbes pour le simulateur (graine fixe : mêmes valeurs à chaque démo).
import { heureLocale } from "./evaluate.js";

const alea = (n) => {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
};

// Usage normal : rafales de chasse d'eau (6-9 L/min, ~40 s), rares la nuit
const usage = (f, idx, h) => {
  const proba = h >= 1 && h < 5 ? 0.02 : 0.1;
  return alea(f * 100003 + (idx >> 2)) < proba ? 6 + alea(f * 7 + idx) * 3 : 0;
};

const borne = (x) => Math.max(0, Math.min(1, x));

// t = minutes virtuelles depuis le début du scénario (null = fonctionnement normal)
// fermes : { 3: true } quand le concierge a fermé le robinet resté ouvert
export function valeursScenario(nom, t, ts, idx, baseline, fermes = {}) {
  const h = heureLocale(ts);
  const base = baseline[h];
  let facteur = 1; // part de la pression nominale
  let coupure = false; // eau totalement coupée
  let retour = null; // minutes écoulées depuis le retour de l'eau

  if (nom === "baisse_progressive" && t !== null) {
    if (t < 15) facteur = 1 - t / 15;
    else if (t < 40) facteur = 0;
    else retour = t - 40;
  } else if (nom === "chute_brutale" && t !== null) {
    if (t < 40) facteur = 0;
    else retour = t - 40;
  } else if (nom === "nuit_de_coupure" && t !== null) {
    if (t < 15) facteur = 1 - t / 15;
    else if (t < 40) facteur = 0;
    else retour = t - 40;
  }
  if (facteur < 0.1) coupure = true;

  const bruit = 1 + (alea(idx * 7) - 0.5) * 0.06;
  const P = coupure ? 0 : base * facteur * bruit;

  const F = [1, 2, 3, 4].map((f) => {
    if (coupure) return 0;
    let v = usage(f, idx, h);
    if (facteur < 1) v *= borne((facteur - 0.1) / 0.9);
    if (retour !== null && retour < 3 && nom === "nuit_de_coupure") v = 8 + alea(idx + f) * 1.5; // remplissage simultané
    if (retour !== null && retour >= 3 && nom === "nuit_de_coupure" && f === 3 && !fermes[3]) v = 6 + alea(idx) * 0.8; // robinet resté ouvert
    return +v.toFixed(2);
  });

  return { P0: +P.toFixed(2), F1: F[0], F2: F[1], F3: F[2], F4: F[3] };
}

export const SCENARIOS = {
  baisse_progressive: "La pression décline sur 15 min jusqu'à la coupure.",
  chute_brutale: "La pression passe à 0 d'un coup (pompe arrêtée).",
  nuit_de_coupure: "Baisse, coupure à 02:00, retour d'eau avec un robinet ouvert à l'étage 3.",
};
