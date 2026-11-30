import { Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { accueil } from "../utils";

// Contrôle d'accès par rôle (F3). Le vrai contrôle reste côté serveur : ceci n'est qu'un confort d'interface.
function RoutePrivee({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={accueil(user.role)} replace />;
  return children;
}

export default RoutePrivee;
