// Test rapide du moteur sans framework : node src/engine/evaluate.test.js
import { REGLAGES as S } from "../data/seed.js";
import { evaluerPression, evaluerDebit, etatPression, etatDebit } from "./evaluate.js";
import { valeursScenario } from "./scenarios.js";

const T0 = Date.UTC(2026, 10, 29, 0, 45);
const ok = (c, m) => { if (!c) { console.error("✗", m); process.exitCode = 1; } else console.log("✓", m); };

function jouer(nom, minutes, fermes = {}) {
  let P = etatPression(); const F = [1, 2, 3, 4].map(etatDebit); const evts = [];
  for (let i = 1; i <= minutes * 6; i++) {
    const ts = T0 + i * 10000; const t = (ts - T0) / 60000;
    const v = valeursScenario(nom, t, ts, i, S.baseline, fermes);
    const base = S.baseline[(new Date(ts).getUTCHours() + 1) % 24];
    const rP = evaluerPression(P, { ts, value: v.P0 }, S); P = rP.newState;
    rP.events.forEach((e) => evts.push({ t, e: e.type + ":" + e.alert + ":" + (e.severity || ""), f: 0 }));
    const val = [v.F1, v.F2, v.F3, v.F4];
    val.forEach((x, k) => {
      const autres = val.filter((_, j) => j !== k);
      const moy = autres.reduce((a, b) => a + b, 0) / 3;
      const ctx = { pressionBasse: v.P0 / base < S.supplyCriticalRatio, simultane: autres.filter((y) => y >= S.suspectFlowLpm).length >= 2, ratio: moy > 0 ? x / moy : null };
      const r = evaluerDebit(F[k], { ts, value: x }, S, ctx); F[k] = r.newState;
      r.events.forEach((e) => evts.push({ t, e: e.type + ":" + e.alert + ":" + (e.severity || ""), f: k + 1 }));
    });
  }
  return evts;
}
const prem = (evts, e, f) => evts.find((x) => x.e.startsWith(e) && x.f === f);

// Nuit normale de 4 h : zéro fausse alerte (robinets fermés, pression normale)
const calme = jouer("", 240);
ok(calme.length === 0, "nuit normale de 4 h : 0 alerte");

const nuit = jouer("nuit_de_coupure", 80);
const sd = prem(nuit, "open:SUPPLY_DROP:warning", 0);
ok(sd && sd.t > 4 && sd.t < 10, `SUPPLY_DROP warning à t=${sd?.t.toFixed(1)} min`);
ok(prem(nuit, "open:SUPPLY_DROP:critical", 0), "SUPPLY_DROP critical");
[1, 2, 3, 4].forEach((f) => ok(prem(nuit, "open:WATER_CUT", f), `WATER_CUT étage ${f}`));
[1, 2, 3, 4].forEach((f) => ok(prem(nuit, "clear:WATER_CUT", f), `retour : WATER_CUT étage ${f} conditionActive=false`));
ok(!prem(nuit, "open:SUSPECT_RESTORE", 1) && !prem(nuit, "open:SUSPECT_RESTORE", 2) && !prem(nuit, "open:SUSPECT_RESTORE", 4), "remplissage simultané : pas de SUSPECT_RESTORE aux étages 1, 2, 4");
const su = prem(nuit, "open:SUSPECT_RESTORE", 3);
ok(su && su.e.endsWith("critical"), `SUSPECT_RESTORE critical étage 3 à t=${su?.t.toFixed(1)} min`);

const brutale = jouer("chute_brutale", 30);
const cut = prem(brutale, "open:WATER_CUT", 1); const pre = prem(brutale, "open:SUPPLY_DROP", 0);
console.log(`chute_brutale : SUPPLY_DROP à t=${pre?.t.toFixed(1)} min, WATER_CUT à t=${cut?.t.toFixed(1)} min`);

const baisse = jouer("baisse_progressive", 40);
const p2 = prem(baisse, "open:SUPPLY_DROP", 0); const c2 = prem(baisse, "open:WATER_CUT", 1);
ok(p2 && c2 && c2.t - p2.t >= 10, `préavis baisse_progressive = ${(c2?.t - p2?.t).toFixed(1)} min (cible ≥ 10)`);
