import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useBuilding from "../hooks/useBuilding";
import FiltresAlertes from "../components/FiltresAlertes";
import LigneAlerte from "../components/LigneAlerte";
import { carte } from "../styles";
import { filtrerAlertes, trierAlertes } from "../utils";

function Alerts({ onResoudre }) {
  const { user } = useAuth();
  const { etat, prendre } = useBuilding();
  const { notifier } = useOutletContext();
  const [statut, setStatut] = useState("en_cours");
  const [gravite, setGravite] = useState("toutes");
  const [recherche, setRecherche] = useState("");

  const liste = filtrerAlertes(trierAlertes(etat.alertes), { statut, gravite, recherche });

  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Alertes</h1>
      <p className="mb-5 text-sm text-doux">Chaque incident est daté, pris en charge puis résolu avec une note.</p>

      <FiltresAlertes
        statut={statut} onStatut={setStatut}
        gravite={gravite} onGravite={setGravite}
        recherche={recherche} onRecherche={setRecherche}
      />

      <div className="grid gap-3">
        {liste.length === 0 && <p className={`${carte} text-center text-sm text-doux`}>Aucune alerte pour ces filtres.</p>}
        {liste.map((a) => (
          <LigneAlerte
            key={a.id}
            alerte={a}
            detail
            peutAgir
            onPrendre={(id) => {
              prendre(id, user.nom);
              notifier("Alerte prise en charge");
            }}
            onResoudre={onResoudre}
          />
        ))}
      </div>
    </>
  );
}

export default Alerts;
