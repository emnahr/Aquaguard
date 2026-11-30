import { barreAlerte, carte } from "../styles";
import { ETAT_ETAGE, nombre } from "../utils";
import Pastille from "./Pastille";

function CarteEtage({ n, debit, mode, alertes }) {
  const e = ETAT_ETAGE[mode];
  return (
    <article className={`${carte} border-l-4 ${barreAlerte[e.ton]}`} aria-label={`Étage ${n}`}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-bold">Étage {n}</h3>
        <Pastille ton={e.ton} Icone={e.Icone}>{e.label}</Pastille>
      </div>
      <p className="mt-3 font-titre text-3xl font-bold">
        {nombre(debit)} <span className="text-sm font-medium text-doux">L/min</span>
      </p>
      <p className="mt-1 text-sm text-doux">
        {alertes > 0 ? `${alertes} alerte${alertes > 1 ? "s" : ""} en cours` : "Aucune alerte"}
      </p>
    </article>
  );
}

export default CarteEtage;
