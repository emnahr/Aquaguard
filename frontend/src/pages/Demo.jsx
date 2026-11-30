import { Info, RotateCcw } from "lucide-react";
import CarteScenario from "../components/CarteScenario";
import useBuilding from "../hooks/useBuilding";
import { btnSecondaire, carte } from "../styles";
import { SCENARIOS } from "../engine/scenarios";
import { fmtHeure } from "../utils";

const NOMS = { baisse_progressive: "Baisse progressive", chute_brutale: "Chute brutale", nuit_de_coupure: "Nuit de coupure" };
const VITESSES = [[1, "Lent"], [3, "Démo"], [6, "Rapide"]];

function Demo() {
  const { etat, lancer, reinitialiser, regler } = useBuilding();
  const actif = etat.scenario?.nom;

  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Panneau de démonstration</h1>
      <p className="mb-5 text-sm text-doux">
        Les scénarios envoient des relevés virtuels au même moteur de détection : les alertes sont calculées, jamais écrites à la main.
      </p>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {Object.entries(SCENARIOS).map(([nom, desc]) => (
          <CarteScenario key={nom} nom={NOMS[nom]} description={desc} actif={actif === nom} onLancer={() => lancer(nom)} />
        ))}
      </div>

      <div className={`${carte} mb-6 flex flex-wrap items-center gap-4`}>
        <div>
          <p className="text-sm text-doux">Scénario en cours</p>
          <p className="font-bold">{actif ? NOMS[actif] : "Aucun (fonctionnement normal)"}</p>
        </div>
        <div>
          <p className="text-sm text-doux">Heure virtuelle (Tunis)</p>
          <p className="font-titre text-xl font-bold">{fmtHeure(etat.ts)}</p>
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="Vitesse de simulation">
          {VITESSES.map(([v, l]) => (
            <button key={v} className={`${btnSecondaire} ${etat.vitesse === v ? "bg-accent-doux! font-bold" : ""}`} aria-pressed={etat.vitesse === v} onClick={() => regler(v)}>{l}</button>
          ))}
        </div>
        <button className={`${btnSecondaire} ml-auto`} onClick={reinitialiser}><RotateCcw size={16} /> Réinitialiser</button>
      </div>

      <div className={`${carte} flex gap-3 text-sm`}>
        <Info size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
        <p className="text-doux">
          Avec un simulateur, la pré-alerte fonctionne forcément : la courbe est choisie. Cette démo prouve la chaîne logicielle
          (relevé, moteur, alerte, direct), pas l’efficacité de la détection sur des mesures réelles. Dans « Chute brutale », la pression
          tombe à 0 sans déclin : il n’y a aucun préavis possible avant la coupure.
        </p>
      </div>
    </>
  );
}

export default Demo;
