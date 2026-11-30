import { Play } from "lucide-react";
import { btn, carte } from "../styles";

function CarteScenario({ nom, description, actif, onLancer }) {
  return (
    <div className={`${carte} flex flex-col ${actif ? "ring-2 ring-accent" : ""}`}>
      <h2 className="text-lg font-bold">{nom}</h2>
      <p className="mt-1 flex-1 text-sm text-doux">{description}</p>
      <button className={`${btn} mt-4`} onClick={onLancer}><Play size={16} /> Lancer</button>
    </div>
  );
}

export default CarteScenario;
