import { useState } from "react";
import { Check } from "lucide-react";
import { btn, btnSecondaire, champ } from "../styles";

function ModaleResolution({ alerte, onFermer, onConfirmer }) {
  const [note, setNote] = useState("");
  const vide = note.trim() === "";
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-marine/60 p-4" onClick={onFermer}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="titre-modale"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          onConfirmer(alerte.id, note);
        }}
        className="w-full max-w-md rounded-2xl border border-ligne bg-surface p-6 shadow-xl"
      >
        <h2 id="titre-modale" className="text-xl font-bold">Résoudre l’incident {alerte.id}</h2>
        <label className="mt-4 block text-sm font-medium">
          Note de résolution (obligatoire)
          <textarea
            autoFocus
            rows={4}
            className={`${champ} mt-2`}
            placeholder="Qu’avez-vous vérifié ou fait ?"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        {vide && <p className="mt-2 text-sm text-doux">Écrivez une note pour pouvoir résoudre l’incident.</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className={btnSecondaire} onClick={onFermer}>Annuler</button>
          <button className={btn} disabled={vide}>
            <Check size={16} /> Résoudre
          </button>
        </div>
      </form>
    </div>
  );
}

export default ModaleResolution;
