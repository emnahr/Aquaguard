import { useState } from "react";
import { btn, btnSecondaire, champ } from "../styles";
import { COMPTES_DEMO } from "../data/seed";

// Le formulaire porte son état, sa validation et son envoi ; le parent ne reçoit que onConnecter(email, mdp)
function FormulaireConnexion({ onConnecter, children }) {
  const [form, setForm] = useState({ email: "", mdp: "" });
  const [erreur, setErreur] = useState("");
  const [charge, setCharge] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const entrer = async (email, mdp) => {
    setErreur("");
    setCharge(true);
    try {
      await onConnecter(email, mdp);
    } catch (err) {
      setErreur(err.message);
      setCharge(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    entrer(form.email, form.mdp);
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label className="text-sm font-medium">
          E-mail
          <input className={`${champ} mt-1`} type="email" name="email" value={form.email} onChange={handleChange} required />
        </label>
        <label className="text-sm font-medium">
          Mot de passe
          <input className={`${champ} mt-1`} type="password" name="mdp" value={form.mdp} onChange={handleChange} required minLength={8} />
        </label>
        {erreur && <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-300">{erreur}</p>}
        <button className={btn} disabled={charge}>{charge ? "Connexion…" : "Se connecter"}</button>
      </form>
      {children}
      <div className="mt-6 border-t border-ligne pt-4">
        <p className="mb-2 text-sm font-medium text-doux">Comptes de démonstration</p>
        <div className="flex flex-wrap gap-2">
          {COMPTES_DEMO.map((c) => (
            <button key={c.email} type="button" className={btnSecondaire} onClick={() => entrer(c.email, c.mdp)}>
              {c.libelle}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

export default FormulaireConnexion;
