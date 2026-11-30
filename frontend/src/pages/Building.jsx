import { useMemo } from "react";
import { Gauge, Layers, ShieldAlert } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useBuilding from "../hooks/useBuilding";
import { etatBatiment } from "../engine/selecteurs";
import { ETAT_ALIM, nombre, trierAlertes } from "../utils";
import { carte } from "../styles";
import Pastille from "../components/Pastille";
import CarteEtage from "../components/CarteEtage";
import LigneAlerte from "../components/LigneAlerte";
import CourbeLive from "../components/CourbeLive";
import CarteStat from "../components/CarteStat";

function Building({ onResoudre }) {
  const { user } = useAuth();
  const { etat, prendre } = useBuilding();
  const { notifier } = useOutletContext();
  const b = useMemo(() => etatBatiment(etat), [etat]);
  const alim = ETAT_ALIM[b.alimentation.mode];
  const enTete = trierAlertes(b.actives).slice(0, 3);

  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Bâtiment</h1>
      <p className="mb-5 text-sm text-doux">État de l’alimentation et des 4 étages, mis à jour en direct.</p>

      <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-linear-to-r from-[#0d3040] to-[#105051] p-6 text-white">
        <div>
          <p className="text-sm text-slate-300">Pression d’entrée</p>
          <p className="font-titre text-5xl font-extrabold">
            {nombre(b.alimentation.pression)} <span className="text-lg font-medium text-slate-300">bar</span>
          </p>
        </div>
        <div className="text-right">
          <Pastille ton={alim.ton} Icone={alim.Icone}>{alim.label}</Pastille>
          <p className="mt-2 text-sm text-slate-300">
            {Math.round(b.alimentation.ratio * 100)} % de la ligne de base ({nombre(b.alimentation.base)} bar à cette heure)
          </p>
        </div>
      </section>

      <h2 className="mb-3 text-lg font-bold">Alertes en cours</h2>
      <div className="mb-6 grid gap-3">
        {enTete.length === 0 && (
          <p className={`${carte} text-sm text-doux`}>Aucune alerte en cours. Lancez un scénario depuis la page Démo pour voir le système réagir.</p>
        )}
        {enTete.map((a) => (
          <LigneAlerte
            key={a.id}
            alerte={a}
            peutAgir
            onPrendre={(id) => {
              prendre(id, user.nom);
              notifier("Alerte prise en charge");
            }}
            onResoudre={onResoudre}
          />
        ))}
      </div>

      <h2 className="mb-3 text-lg font-bold">Étages</h2>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {b.etages.map((e) => <CarteEtage key={e.n} {...e} />)}
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <CarteStat Icone={Gauge} titre="Capteurs actifs" valeur="5" unite="/ 5" note="1 pression, 4 débit (simulés)" />
        <CarteStat Icone={Layers} titre="Étages normaux" valeur={b.etages.filter((e) => e.mode === "NORMAL").length} unite="/ 4" />
        <CarteStat Icone={ShieldAlert} titre="Alertes en cours" valeur={b.actives.length} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <CourbeLive
          titre="Pression d’entrée"
          unite="bar"
          donnees={etat.serie}
          lignes={[
            { cle: "P0", nom: "Pression", couleur: "#0f8f86" },
            { cle: "base", nom: "Ligne de base", couleur: "#8a9aa6", pointille: true },
          ]}
        />
        <CourbeLive
          titre="Débit par étage"
          unite="L/min"
          donnees={etat.serie}
          lignes={[
            { cle: "F1", nom: "Étage 1", couleur: "#0f8f86" },
            { cle: "F2", nom: "Étage 2", couleur: "#d9534f" },
            { cle: "F3", nom: "Étage 3", couleur: "#4a86e8" },
            { cle: "F4", nom: "Étage 4", couleur: "#d99a2b" },
          ]}
        />
      </div>
    </>
  );
}

export default Building;
