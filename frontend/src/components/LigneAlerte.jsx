import { Check, CheckCheck, Hand } from "lucide-react";
import { barreAlerte, btn, btnSecondaire, carte } from "../styles";
import { GRAVITE, STATUT, TYPE_ALERTE, fmtJourHeure, texteDetails, titreAlerte } from "../utils";
import Pastille from "./Pastille";

// peutAgir : concierge et admin seulement. Le dashboard habitant est en lecture seule.
function LigneAlerte({ alerte: a, peutAgir, detail, onPrendre, onResoudre }) {
  const g = GRAVITE[a.severity];
  const ouverte = a.status !== "resolue";
  return (
    <article className={`${carte} border-l-4 ${barreAlerte[a.severity]} ${ouverte ? "" : "opacity-75"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <Pastille ton={a.severity} Icone={g.Icone}>{g.label}</Pastille>
        <span className="text-sm font-medium text-doux">{TYPE_ALERTE[a.type]}</span>
        <span className="ml-auto text-sm text-doux">
          {a.etage ? `Étage ${a.etage}` : "Bâtiment"} · {fmtJourHeure(a.openedAt)}
        </span>
      </div>
      <h3 className="mt-2 text-base font-bold">{titreAlerte(a.type, a.etage)}</h3>
      <p className="text-sm text-doux">{texteDetails(a)}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-full border border-ligne px-2.5 py-0.5 font-medium">{STATUT[a.status]}</span>
        {ouverte && (
          <span className="text-doux">{a.conditionActive ? "Situation en cours" : "Situation terminée, à clôturer"}</span>
        )}
      </div>

      {detail && (
        <ol className="mt-3 space-y-1 border-t border-ligne pt-3 text-sm text-doux">
          <li>{fmtJourHeure(a.openedAt)} · Alerte ouverte</li>
          {a.acknowledgedAt && <li>{fmtJourHeure(a.acknowledgedAt)} · Prise en charge par {a.acknowledgedBy}</li>}
          {a.resolvedAt && (
            <li>
              {fmtJourHeure(a.resolvedAt)} · Résolue par {a.resolvedBy} : « {a.resolutionNote} »
            </li>
          )}
        </ol>
      )}

      {peutAgir && ouverte && (
        <div className="mt-4 flex flex-wrap gap-2">
          {a.status === "nouvelle" && (
            <button className={btnSecondaire} onClick={() => onPrendre(a.id)}>
              <Hand size={16} /> Prendre en charge
            </button>
          )}
          <button className={btn} onClick={() => onResoudre(a)}>
            <Check size={16} /> Résoudre avec une note
          </button>
        </div>
      )}
      {!ouverte && !detail && (
        <p className="mt-3 flex items-center gap-1.5 text-sm text-doux">
          <CheckCheck size={14} /> Résolue
        </p>
      )}
    </article>
  );
}

export default LigneAlerte;
