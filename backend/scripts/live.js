// Simulateur EN DIRECT : la vie quotidienne du foyer (débit de base + rafales de chasse d'eau)
// envoyée en continu à la vraie route POST /api/ingest, avec la clé de chaque capteur.
// L'heure virtuelle avance de 10 s à chaque seconde réelle (x10). On déclenche les incidents au clavier.
//
// Usage :  npm run live        puis taper une commande + Entrée :
//   1 = baisse progressive    2 = chute brutale    3 = nuit de coupure
//   f = fermer le robinet resté ouvert (étage 3)    0 = retour à la vie normale    q = quitter
import fs from "fs";
import readline from "readline";
import { valeursScenario } from "../src/engine/scenarios.js";
import { REGLAGES } from "../src/data/seed.js";

const API = process.env.API_URL || "http://localhost:5000";
const cles = JSON.parse(fs.readFileSync(new URL("../.sensor-keys.json", import.meta.url)));
const PAS = 10000; // 10 s virtuelles entre deux relevés (CDC : un relevé toutes les 10 s)
const TICK_MS = Number(process.env.TICK_MS || 1000); // 1 relevé par seconde réelle => x10
const RETARD_H = Number(process.env.RETARD_H || 6); // l'heure virtuelle démarre 6 h dans le passé (ts futurs refusés par l'API)

const NOMS = { 1: "baisse_progressive", 2: "chute_brutale", 3: "nuit_de_coupure" };
let ts = Math.floor((Date.now() - RETARD_H * 3600000) / PAS) * PAS;
let idx = 0;
let scenario = null; // nom du scénario en cours
let debutScenario = 0;
let fermes = {};

async function envoyer(id, valeur) {
  const res = await fetch(API + "/api/ingest", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": cles[id] },
    body: JSON.stringify({ readings: [{ ts: new Date(ts).toISOString(), value: valeur }] }),
  });
  if (res.status !== 202) throw new Error(`${id} : ${res.status} ${await res.text()}`);
}

const heure = () => new Date(ts + 3600000).toISOString().slice(11, 16);

const r = readline.createInterface({ input: process.stdin });
r.on("line", (l) => {
  const c = l.trim().toLowerCase();
  if (NOMS[c]) {
    scenario = NOMS[c];
    debutScenario = ts;
    fermes = {};
    console.log(`\n>>> Scénario « ${scenario} » lancé à ${heure()} (heure virtuelle)`);
  } else if (c === "f") {
    fermes[3] = true;
    console.log("\n>>> Robinet de l'étage 3 fermé");
  } else if (c === "0") {
    scenario = null;
    fermes = {};
    console.log("\n>>> Retour à la vie normale");
  } else if (c === "q") {
    process.exit(0);
  } else if (c) {
    console.log("Commandes : 1, 2, 3, f, 0, q");
  }
});

console.log(`Simulateur en direct → ${API}  (heure virtuelle de départ : ${heure()})`);
console.log("Commandes : 1 baisse progressive · 2 chute brutale · 3 nuit de coupure · f fermer robinet · 0 normal · q quitter\n");

while (true) {
  if (ts > Date.now() + 4 * 60000) {
    console.log("\nL'heure virtuelle a rattrapé l'heure réelle. Relancez « npm run seed » puis « npm run live ».");
    process.exit(0);
  }
  idx++;
  const t = scenario ? (ts - debutScenario) / 60000 : null;
  const v = valeursScenario(scenario, t, ts, idx, REGLAGES.baseline, fermes);
  try {
    await Promise.all(Object.keys(cles).map((id) => envoyer(id, v[id])));
    process.stdout.write(`\r${heure()}  P0 ${v.P0.toFixed(2)} bar  F1 ${v.F1}  F2 ${v.F2}  F3 ${v.F3}  F4 ${v.F4}  ${scenario ?? "normal"}      `);
  } catch (e) {
    console.error("\n" + e.message);
    process.exit(1);
  }
  ts += PAS;
  await new Promise((r) => setTimeout(r, TICK_MS));
}