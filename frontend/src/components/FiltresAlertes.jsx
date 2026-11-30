import { btnSecondaire, carte, champ } from "../styles";

const STATUTS = [["en_cours", "En cours"], ["resolue", "Résolues"], ["toutes", "Toutes"]];

// Composant contrôlé : les filtres vivent dans la page, l'affichage ici
function FiltresAlertes({ statut, onStatut, gravite, onGravite, recherche, onRecherche }) {
  return (
    <div className={`${carte} mb-5 flex flex-wrap items-center gap-3`}>
      <input className={`${champ} sm:max-w-xs`} placeholder="Rechercher (étage 3, AG-0002…)" value={recherche} onChange={(e) => onRecherche(e.target.value)} aria-label="Rechercher une alerte" />
      <div className="flex gap-1" role="group" aria-label="Filtrer par statut">
        {STATUTS.map(([v, l]) => (
          <button key={v} className={`${btnSecondaire} ${statut === v ? "bg-accent-doux! font-bold" : ""}`} aria-pressed={statut === v} onClick={() => onStatut(v)}>{l}</button>
        ))}
      </div>
      <select className={`${champ} sm:w-48`} value={gravite} onChange={(e) => onGravite(e.target.value)} aria-label="Filtrer par gravité">
        <option value="toutes">Toutes les gravités</option>
        <option value="critical">Critique</option>
        <option value="warning">Avertissement</option>
      </select>
    </div>
  );
}

export default FiltresAlertes;
