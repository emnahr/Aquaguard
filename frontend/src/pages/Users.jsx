import { useOutletContext } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import TableauUtilisateurs from "../components/TableauUtilisateurs";
import { ROLES } from "../utils";

function Users() {
  const { user, utilisateurs, changerRole } = useAuth();
  const { notifier } = useOutletContext();

  const handleRole = (u, role) => {
    const r = changerRole(u.id, role);
    notifier(r.ok ? `Rôle de ${u.nom} : ${ROLES[role]}` : r.erreur);
  };

  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Utilisateurs</h1>
      <p className="mb-5 text-sm text-doux">Gérez les rôles. Le dernier administrateur ne peut pas être rétrogradé.</p>
      <TableauUtilisateurs utilisateurs={utilisateurs} moiId={user.id} onChangerRole={handleRole} />
    </>
  );
}

export default Users;
