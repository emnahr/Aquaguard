import { carte } from "../styles";

function CarteStat({ Icone, titre, valeur, unite, note }) {
  return (
    <div className={carte}>
      <div className="flex items-center gap-2 text-sm font-medium text-doux">
        <Icone size={16} aria-hidden="true" /> {titre}
      </div>
      <p className="mt-2 font-titre text-3xl font-bold">
        {valeur}
        {unite && <span className="ml-1 text-sm font-medium text-doux">{unite}</span>}
      </p>
      {note && <p className="mt-1 text-sm text-doux">{note}</p>}
    </div>
  );
}

export default CarteStat;
