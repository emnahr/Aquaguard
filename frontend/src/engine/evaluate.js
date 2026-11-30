// Moteur de détection : fonctions PURES, sans accès à la base (CDC §3.4.4).
// evaluer*(state, reading, settings, ctx) -> { newState, events }
// Les durées viennent de la différence de ts entre relevés, jamais de l'heure du serveur.

const MIN = 60000;

// Africa/Tunis = UTC+1 toute l'année (pas d'heure d'été)
export const heureLocale = (ts) => (new Date(ts).getUTCHours() + 1) % 24;
export const baseAt = (settings, ts) => settings.baseline[heureLocale(ts)];

export const etatPression = () => ({ mode: "NORMAL", lowSince: null, okSince: null, lastTs: 0 });
export const etatDebit = () => ({
  mode: "NORMAL", zeroSince: null, restoreAt: null, highSince: null, calmSince: null, suspectRaised: false, lastTs: 0,
});

// R6 : baisse d'alimentation (pré-alerte). NORMAL -> LOW -> CRITICAL -> NORMAL
export function evaluerPression(state, r, s) {
  if (r.ts <= state.lastTs) return { newState: state, events: [] }; // hors ordre : stocké, ignoré
  const ratio = r.value / baseAt(s, r.ts);
  const st = { ...state, lastTs: r.ts };
  const events = [];

  if (ratio < s.supplyDropRatio) {
    st.okSince = null;
    st.lowSince = st.lowSince ?? r.ts;
    if (r.ts - st.lowSince >= s.supplyDropMinMinutes * MIN) {
      const critical = ratio < s.supplyCriticalRatio;
      st.mode = critical ? "CRITICAL" : "LOW";
      events.push({ type: "open", alert: "SUPPLY_DROP", severity: critical ? "critical" : "warning", details: { pression: r.value, ratio } });
    }
  } else if (ratio > s.supplyOkRatio) {
    st.okSince = st.okSince ?? r.ts;
    if (r.ts - st.okSince >= s.supplyOkMinutes * MIN || st.mode === "NORMAL") {
      if (st.mode !== "NORMAL") events.push({ type: "clear", alert: "SUPPLY_DROP" });
      st.mode = "NORMAL";
      st.lowSince = null;
    }
  } else {
    // zone grise 70-85 % : variation d'usage tant qu'aucune alerte n'a été levée
    st.okSince = null;
    if (st.mode === "NORMAL") st.lowSince = null;
  }
  return { newState: st, events };
}

// R1 coupure, R2 retour suspect. NORMAL -> CUT -> RESTORING -> NORMAL
// ctx : { pressionBasse, simultane, ratio }
//  - pressionBasse : sans elle, un débit nul = robinets fermés, PAS une coupure
//  - simultane     : remplissage de plusieurs étages en même temps -> pas suspect
export function evaluerDebit(state, r, s, ctx = {}) {
  if (r.ts <= state.lastTs) return { newState: state, events: [] };
  const st = { ...state, lastTs: r.ts };
  const events = [];
  const v = r.value;

  if (v <= s.cutThresholdLpm) {
    st.highSince = null;
    st.calmSince = null;
    if (ctx.pressionBasse) {
      st.zeroSince = st.zeroSince ?? r.ts;
      if (st.mode !== "CUT" && r.ts - st.zeroSince >= s.cutMinMinutes * MIN) {
        st.mode = "CUT";
        st.suspectRaised = false;
        events.push({ type: "open", alert: "WATER_CUT", severity: "warning", details: { pression: ctx.pression } });
      }
    } else {
      st.zeroSince = null; // 0 avec pression normale = robinets fermés
    }
    return { newState: st, events };
  }

  st.zeroSince = null;
  if (st.mode === "CUT") {
    st.mode = "RESTORING";
    st.restoreAt = r.ts;
    st.highSince = null;
    st.calmSince = null;
    events.push({ type: "clear", alert: "WATER_CUT" });
  }

  if (st.mode === "RESTORING") {
    if (v >= s.suspectFlowLpm && !ctx.simultane) {
      st.calmSince = null;
      st.highSince = st.highSince ?? r.ts;
      if (!st.suspectRaised && r.ts - st.highSince >= s.suspectMinMinutes * MIN) {
        st.suspectRaised = true;
        events.push({ type: "open", alert: "SUSPECT_RESTORE", severity: "critical", details: { debit: v, ratio: ctx.ratio } });
      }
    } else {
      st.highSince = null;
      if (v < s.suspectFlowLpm) {
        st.calmSince = st.calmSince ?? r.ts;
        if (r.ts - st.calmSince >= 2 * MIN) {
          if (st.suspectRaised) events.push({ type: "clear", alert: "SUSPECT_RESTORE" });
          st.mode = "NORMAL";
          st.suspectRaised = false;
        }
      }
    }
    if (st.mode === "RESTORING" && r.ts - st.restoreAt >= s.restoreWatchMinutes * MIN) {
      st.mode = "NORMAL"; // fin de la surveillance (30 min) ; l'alerte reste ouverte jusqu'à résolution
      st.suspectRaised = false;
    }
  }
  return { newState: st, events };
}
