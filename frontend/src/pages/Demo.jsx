import { Info, Terminal } from "lucide-react";
import { btnSecondaire, carte } from "../styles";

const SCENARIOS = [
  ["baisse_progressive", "Baisse progressive", "La pression décline sur 15 min, puis coupure : la pré-alerte arrive avant la coupure."],
  ["chute_brutale", "Chute brutale", "La pression tombe à 0 d’un coup : aucun préavis, la coupure est constatée par le débit."],
  ["nuit_de_coupure", "Nuit de coupure", "Baisse, coupure à 02:00 sur les 4 étages, retour de l’eau avec un robinet resté ouvert à l’étage 3."],
];

function Demo() {
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Panneau de démonstration</h1>
      <p className="mb-5 text-sm text-doux">
        Le simulateur tourne côté serveur : il envoie des relevés à la vraie route POST /api/ingest, avec la clé de chaque capteur.
        Les alertes sont calculées par le moteur, jamais écrites à la main. Elles apparaissent ici en quelques secondes.
      </p>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {SCENARIOS.map(([nom, titre, desc]) => (
          <article key={nom} className={carte}>
            <h2 className="font-bold">{titre}</h2>
            <p className="mt-1 text-sm text-doux">{desc}</p>
            <p className={`${btnSecondaire} mt-4 flex items-center gap-2 font-mono text-xs`}>
              <Terminal size={14} aria-hidden="true" /> npm run simulate -- {nom}
            </p>
          </article>
        ))}
      </div>

      <div className={`${carte} flex gap-3 text-sm`}>
        <Info size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
        <p className="text-doux">
          Lancez la commande dans un terminal du dossier backend, serveur démarré et base remplie (npm run seed). Pour rejouer,
          relancez le seed : il efface les relevés et les alertes. Avec un simulateur, la pré-alerte fonctionne forcément : cette démo
          prouve la chaîne logicielle, pas l’efficacité de la détection sur des mesures réelles.
        </p>
      </div>
    </>
  );
}

export default Demo;