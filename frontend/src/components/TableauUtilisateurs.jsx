import { carte, champ } from "../styles";
import { ROLES } from "../utils";

function TableauUtilisateurs({ utilisateurs, moiId, onChangerRole }) {
  return (
    <div className={`${carte} overflow-x-auto p-0`}>
      <table className="w-full text-left text-sm">
        <thead className="border-b border-ligne text-doux">
          <tr><th className="p-3">Nom</th><th className="p-3">E-mail</th><th className="p-3">Étage</th><th className="p-3">Rôle</th></tr>
        </thead>
        <tbody>
          {utilisateurs.map((u) => (
            <tr key={u.id} className="border-b border-ligne last:border-0">
              <td className="p-3 font-semibold">{u.nom}{u.id === moiId && <span className="ml-2 text-xs text-doux">(vous)</span>}</td>
              <td className="p-3 text-doux">{u.email}</td>
              <td className="p-3">{u.etage ?? "—"}</td>
              <td className="p-3">
                <select className={`${champ} w-36`} value={u.role} onChange={(e) => onChangerRole(u, e.target.value)} aria-label={`Rôle de ${u.nom}`}>
                  {Object.entries(ROLES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TableauUtilisateurs;
