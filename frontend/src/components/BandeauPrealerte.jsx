import { AlertTriangle, ShieldAlert } from "lucide-react";

// Bandeau visible de tous les habitants quand une alerte SUPPLY_DROP est active
function BandeauPrealerte({ alerte }) {
  if (!alerte || !alerte.conditionActive) return null;
  const critique = alerte.severity === "critical";
  const Icone = critique ? ShieldAlert : AlertTriangle;
  return (
    <div
      role="alert"
      className={`mb-6 flex items-start gap-3 rounded-2xl border p-4 ${
        critique
          ? "border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-100"
          : "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
      }`}
    >
      <Icone className="mt-0.5 shrink-0" size={22} aria-hidden="true" />
      <div>
        <p className="font-bold">
          {critique ? "Coupure probable : l’alimentation est très faible" : "Pré-alerte : l’alimentation en eau faiblit"}
        </p>
        <p className="text-sm">Faites vos réserves d’eau maintenant et fermez vos robinets après usage.</p>
      </div>
    </div>
  );
}

export default BandeauPrealerte;
