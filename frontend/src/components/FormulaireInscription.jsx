import { useState } from "react";
import { btn, champ } from "../styles";

function FormulaireInscription({ onInscrire }) {
  const [form, setForm] = useState({ nom: "", email: "", mdp: "", code: "", etage: "1" });
  const [erreur, setErreur] = useState("");
  const [charge, setCharge] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const incomplet = Object.values(form).some((v) => v.trim() === "") || form.mdp.length < 8;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    setCharge(true);
    try {
      await onInscrire(form);
    } catch (err) {
      setErreur(err.message);
      setCharge(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label className="text-sm font-medium">Nom complet
        <input className={`${champ} mt-1`} name="nom" value={form.nom} onChange={handleChange} />
      </label>
      <label className="text-sm font-medium">E-mail
        <input className={`${champ} mt-1`} type="email" name="email" value={form.email} onChange={handleChange} />
      </label>
      <label className="text-sm font-medium">Mot de passe (8 caractères minimum)
        <input className={`${champ} mt-1`} type="password" name="mdp" value={form.mdp} onChange={handleChange} />
      </label>
      <label className="text-sm font-medium">Étage
        <select className={`${champ} mt-1`} name="etage" value={form.etage} onChange={handleChange}>
          {[1, 2, 3, 4].map((n) => <option key={n} value={n}>Étage {n}</option>)}
        </select>
      </label>
      <label className="text-sm font-medium">Code d’invitation
        <input className={`${champ} mt-1`} name="code" placeholder="AG-FOYER-2026" value={form.code} onChange={handleChange} />
      </label>
      {erreur && <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-300">{erreur}</p>}
      <button className={btn} disabled={incomplet || charge}>{charge ? "Création…" : "Créer mon compte"}</button>
    </form>
  );
}

export default FormulaireInscription;
