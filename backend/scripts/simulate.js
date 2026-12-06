// Simulateur autonome : envoie les relevés à la vraie API /api/ingest avec la clé de chaque capteur.
// Usage : node scripts/simulate.js nuit_de_coupure   (ou baisse_progressive, chute_brutale)
import fs from "fs";
import { valeursScenario, SCENARIOS } from "../src/engine/scenarios.js";
import { REGLAGES } from "../src/data/seed.js";

const nom = process.argv[2] || "nuit_de_coupure";
if (!SCENARIOS[nom]) { console.error("Scénarios :", Object.keys(SCENARIOS).join(", ")); process.exit(1); }
const API = process.env.API_URL || "http://localhost:5000";
const cles = JSON.parse(fs.readFileSync(new URL("../.sensor-keys.json", import.meta.url)));
const T0 = Date.UTC(2026, 10, 29, 0, 45); // 01:45 à Tunis
const MINUTES = Number(process.argv[3] || 80);
const fermes = {};

async function envoyer(id, lot) {
  const res = await fetch(API + "/api/ingest", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": cles[id] },
    body: JSON.stringify({ readings: lot }),
  });
  if (res.status !== 202) throw new Error(`${id} : ${res.status} ${await res.text()}`);
}

// un lot de 6 relevés (1 minute virtuelle) par capteur
const lots = { P0: [], F1: [], F2: [], F3: [], F4: [] };
const vider = async () => { for (const id of Object.keys(lots)) if (lots[id].length) { await envoyer(id, lots[id]); lots[id] = []; } };
for (let i = 1; i <= MINUTES * 6; i++) {
  const ts = T0 + i * 10000;
  const v = valeursScenario(nom, (ts - T0) / 60000, ts, i, REGLAGES.baseline, fermes);
  for (const id of Object.keys(lots)) lots[id].push({ ts: new Date(ts).toISOString(), value: v[id] });
  if (i % 6 === 0) await vider(); // 1 min virtuelle par lot, P0 puis les débits
}
await vider();
console.log(`Scénario ${nom} rejoué (${MINUTES} min virtuelles).`);
