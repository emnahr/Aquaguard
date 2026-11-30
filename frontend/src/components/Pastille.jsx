import { pastille } from "../styles";

// Icône + texte : l'état ne repose jamais sur la couleur seule
function Pastille({ ton, Icone, children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${pastille[ton]}`}>
      {Icone && <Icone size={13} aria-hidden="true" />}
      {children}
    </span>
  );
}

export default Pastille;
