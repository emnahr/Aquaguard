import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import TableauUtilisateurs from "../components/TableauUtilisateurs";
import { requete } from "../api/client";
import { ROLES } from "../utils";

function Users() {
  const { user } = useAuth();
  const { notifier } = useOutletContext();
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [erreur, setErreur] = useState("");

  // READ : GET /api/users (réservé à l'admin)
  const charger = useCallback(async () => {
    try {
      const { users } = await requete("/api/users");
      setUtilisateurs(users.map((u) => ({ ...u, id: u._id })));
    } catch (err) {
      setErreur(err.message);
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  // UPDATE : PUT /api/users/:id ; le serveur refuse de rétrograder le dernier admin (409)
  const handleRole = async (u, role) => {
    try {
      await requete(`/api/users/${u.id}`, { method: "PUT", corps: { role, etage: u.etage ?? 1 } });
      notifier(`Rôle de ${u.nom} : ${ROLES[role]}`);
      charger();
    } catch (err) {
      notifier(err.message);
    }
  };

  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Utilisateurs</h1>
      <p className="mb-5 text-sm text-doux">Gérez les rôles. Le dernier administrateur ne peut pas être rétrogradé.</p>
      {erreur && <p className="mb-3 text-sm text-red-600">{erreur}</p>}
      <TableauUtilisateurs utilisateurs={utilisateurs} moiId={user.id} onChangerRole={handleRole} />
    </>
  );
}

export default Users;