import { Activity, Eye, ShieldAlert } from "lucide-react";
import useAuth from "../hooks/useAuth";
import useBuilding from "../hooks/useBuilding";
import BandeauPrealerte from "../components/BandeauPrealerte";
import CarteStat from "../components/CarteStat";
import CourbeLive from "../components/CourbeLive";
import LigneAlerte from "../components/LigneAlerte";
import Pastille from "../components/Pastille";
import { carte } from "../styles";
import { ETAT_ETAGE, nombre, trierAlertes, visiblePour } from "../utils";

// Dashboard habitant : lecture seule, son étage + le bandeau de pré-alerte du bâtiment
function Dashboard() {
  const { user } = useAuth();
  const { etat } = useBuilding();
  const cle = "F" + user.etage;
  const mode = ETAT_ETAGE[etat.detecteurs[cle].mode];
  const mesAlertes = trierAlertes(etat.alertes.filter((a) => a.status !== "resolue" && visiblePour(user, a)));
  const preAlerte = etat.alertes.find((a) => a.type === "SUPPLY_DROP" && a.status !== "resolue");

  return (
    <>
      <BandeauPrealerte alerte={preAlerte} />
      <h1 className="mb-1 text-2xl font-bold">Étage {user.etage}</h1>
      <p className="mb-5 text-sm text-doux">Votre tableau de bord est en lecture seule et ne montre que votre étage.</p>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <CarteStat Icone={Activity} titre="Débit actuel" valeur={nombre(etat.dernier[cle])} unite="L/min" />
        <div className={carte}>
          <p className="flex items-center gap-2 text-sm font-medium text-doux"><Eye size={16} aria-hidden="true" /> État de l’étage</p>
          <div className="mt-3"><Pastille ton={mode.ton} Icone={mode.Icone}>{mode.label}</Pastille></div>
        </div>
        <CarteStat Icone={ShieldAlert} titre="Alertes en cours" valeur={mesAlertes.length} />
      </div>

      <div className="mb-6">
        <CourbeLive titre={`Débit de l’étage ${user.etage}`} unite="L/min" donnees={etat.serie} lignes={[{ cle, nom: `Étage ${user.etage}`, couleur: "#0f8f86" }]} />
      </div>

      <h2 className="mb-3 text-lg font-bold">Alertes de mon étage et du bâtiment</h2>
      <div className="grid gap-3">
        {mesAlertes.length === 0 && <p className={`${carte} text-sm text-doux`}>Tout est calme sur votre étage.</p>}
        {mesAlertes.map((a) => <LigneAlerte key={a.id} alerte={a} />)}
      </div>
    </>
  );
}

export default Dashboard;
