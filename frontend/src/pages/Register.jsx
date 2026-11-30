import { Link, Navigate, useNavigate } from "react-router-dom";
import CadreAuth from "../components/CadreAuth";
import FormulaireInscription from "../components/FormulaireInscription";
import useAuth from "../hooks/useAuth";
import { accueil } from "../utils";

function Register() {
  const { user, inscription } = useAuth();
  const navigate = useNavigate();

  if (user) return <Navigate to={accueil(user.role)} replace />;

  const inscrire = async (donnees) => {
    await inscription(donnees);
    navigate("/");
  };

  return (
    <CadreAuth titre="Créer un compte habitant" sousTitre="Il vous faut le code d’invitation du foyer.">
      <FormulaireInscription onInscrire={inscrire} />
      <p className="mt-4 text-sm text-doux">
        Déjà inscrit ? <Link className="font-semibold text-accent underline" to="/login">Se connecter</Link>
      </p>
    </CadreAuth>
  );
}

export default Register;
