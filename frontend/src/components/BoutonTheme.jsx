import { useContext } from "react";
import { Moon, Sun } from "lucide-react";
import { ThemeContext } from "../ThemeContext.js";
import { btnEntete } from "../styles";

function BoutonTheme() {
  const { sombre, basculerSombre } = useContext(ThemeContext);
  return (
    <button className={btnEntete} onClick={basculerSombre}>
      {sombre ? <Sun size={16} /> : <Moon size={16} />}
      {sombre ? "Mode clair" : "Mode sombre"}
    </button>
  );
}

export default BoutonTheme;
