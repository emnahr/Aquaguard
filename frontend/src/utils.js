import { ShieldAlert, AlertTriangle, Info, CheckCircle2, DropletOff, Eye, Gauge } from "lucide-react";

// Heure locale de Tunis (UTC+1) d'un horodatage virtuel
export const fmtHeure = (ts) => new Date(ts + 3600000).toISOString().slice(11, 16);
export const fmtJourHeure = (ts) => new Date(ts + 3600000).toISOString().slice(8, 10) + "/11 " + fmtHeure(ts);
export const nombre = (x, d = 1) => Number(x).toFixed(d).replace(".", ",");

export const accueil = (role) => (role === "resident" ? "/dashboard" : "/building");

export const ROLES = { admin: "Admin", concierge: "Concierge", resident: "Habitant" };

export const GRAVITE = {
  critical: { label: "Critique", Icone: ShieldAlert },
  warning: { label: "Avertissement", Icone: AlertTriangle },
  info: { label: "Info", Icone: Info },
};
export const STATUT = { nouvelle: "Nouvelle", prise_en_charge: "Prise en charge", resolue: "Résolue" };
export const TYPE_ALERTE = {
  SUPPLY_DROP: "Baisse d’alimentation",
  WATER_CUT: "Coupure",
  SUSPECT_RESTORE: "Retour d’eau suspect",
};

export const ETAT_ETAGE = {
  NORMAL: { label: "Normal", ton: "ok", Icone: CheckCircle2 },
  CUT: { label: "Coupure", ton: "critical", Icone: DropletOff },
  RESTORING: { label: "Retour à surveiller", ton: "warning", Icone: Eye },
};
export const ETAT_ALIM = {
  NORMAL: { label: "Alimentation normale", ton: "ok", Icone: CheckCircle2 },
  LOW: { label: "Alimentation en baisse", ton: "warning", Icone: Gauge },
  CRITICAL: { label: "Alimentation critique", ton: "critical", Icone: ShieldAlert },
};

export function titreAlerte(type, etage) {
  if (type === "SUPPLY_DROP") return "Baisse de l’alimentation en eau";
  if (type === "WATER_CUT") return `Coupure d’eau à l’étage ${etage}`;
  return `Retour d’eau suspect à l’étage ${etage}`;
}

export function texteDetails(a) {
  const d = a.details || {};
  if (d.historique) return "Incident du 27 novembre, relevé après coup.";
  if (a.type === "SUPPLY_DROP") return `Pression ${nombre(d.pression)} bar, soit ${Math.round(d.ratio * 100)} % de la ligne de base.`;
  if (a.type === "WATER_CUT") return `Débit nul depuis 10 min avec une pression d’entrée à ${nombre(d.pression)} bar.`;
  return `${nombre(d.debit)} L/min en continu${d.ratio ? `, ${nombre(d.ratio)} × la moyenne des autres étages` : ", alors que les autres étages sont calmes"}.`;
}

// Un habitant voit son étage + les alertes du bâtiment ; concierge et admin voient tout
export const visiblePour = (user, a) =>
  user.role !== "resident" || a.etage === null || a.etage === user.etage;

const POIDS = { critical: 0, warning: 1, info: 2 };
export const trierAlertes = (liste) =>
  [...liste].sort((a, b) => (POIDS[a.severity] - POIDS[b.severity]) || (b.openedAt - a.openedAt));

// Règle de filtrage de la page Alertes (statut, gravité, texte libre)
export const filtrerAlertes = (liste, { statut, gravite, recherche }) =>
  liste.filter(
    (a) =>
      (statut === "toutes" || (statut === "en_cours" ? a.status !== "resolue" : a.status === "resolue")) &&
      (gravite === "toutes" || a.severity === gravite) &&
      (a.id + " " + a.type + " " + (a.etage ? "étage " + a.etage : "bâtiment")).toLowerCase().includes(recherche.toLowerCase())
  );
