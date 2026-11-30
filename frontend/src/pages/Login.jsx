import { Link, Navigate, useNavigate } from "react-router-dom";
import CadreAuth from "../components/CadreAuth";
import FormulaireConnexion from "../components/FormulaireConnexion";
import useAuth from "../hooks/useAuth";
import { accueil } from "../utils";

function Login() {
  const { user, connexion } = useAuth();
  const navigate = useNavigate();

  if (user) return <Navigate to={accueil(user.role)} replace />;

  const connecter = async (email, mdp) => {
    await connexion(email, mdp);
    navigate("/");
  };

  return (
    <CadreAuth titre="Connexion" sousTitre="Accédez au tableau de bord de votre foyer.">
      <FormulaireConnexion onConnecter={connecter}>
        <p className="mt-4 text-sm text-doux">
          Pas de compte ? <Link className="font-semibold text-accent underline" to="/register">Créer un compte habitant</Link>
        </p>
      </FormulaireConnexion>
    </CadreAuth>
  );
}

export default Login;
