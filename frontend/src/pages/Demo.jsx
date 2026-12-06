import { Info, Terminal } from "lucide-react";
import { btnSecondaire, carte } from "../styles";

const SCENARIOS = [
  ["1", "Baisse progressive", "La pression décline sur 15 min, puis coupure : la pré-alerte arrive avant la coupure."],
  ["2", "Chute brutale", "La pression tombe à 0 d’un coup : aucun préavis, la coupure est constatée par le débit."],
  ["3", "Nuit de coupure", "Baisse, coupure sur les 4 étages, retour de l’eau avec un robinet resté ouvert à l’étage 3."],
];

function Demo() {
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Panneau de démonstration</h1>
      <p className="mb-5 text-sm text-doux">
        Le simulateur tourne côté serveur : il envoie en continu la vie du foyer (débit de base, rafales de chasse d’eau) à la vraie
        route POST /api/ingest. Les alertes sont calculées par le moteur, jamais écrites à la main.
      </p>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {SCENARIOS.map(([touche, titre, desc]) => (
          <article key={touche} className={carte}>
            <h2 className="font-bold">{titre}</h2>
            <p className="mt-1 text-sm text-doux">{desc}</p>
            <p className={`${btnSecondaire} mt-4 flex items-center gap-2 font-mono text-xs`}>
              <Terminal size={14} aria-hidden="true" /> taper {touche} + Entrée
            </p>
          </article>
        ))}
      </div>

      <div className={`${carte} flex gap-3 text-sm`}>
        <Info size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
        <p className="text-doux">
          Dans un terminal du dossier backend (serveur démarré, base remplie avec npm run seed), lancez npm run live. Tapez ensuite 1,
          2 ou 3 puis Entrée pour déclencher un incident, f pour fermer le robinet de l’étage 3, 0 pour revenir à la normale. Pour
          rejouer à zéro, relancez npm run seed. Avec un simulateur, la pré-alerte fonctionne forcément : cette démo prouve la chaîne
          logicielle, pas l’efficacité de la détection sur des mesures réelles.
        </p>
      </div>
    </>
  );
}

export default Demo;