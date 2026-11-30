// Données simulées : AUCUNE mesure réelle (cf. CDC §2, statut du projet).
export const BATIMENT = {
  nom: "Foyer universitaire",
  timezone: "Africa/Tunis",
  etages: 4,
  codeInvitation: "AG-FOYER-2026",
};

// Réglages par défaut du CDC §3.4.2
export const REGLAGES = {
  cutThresholdLpm: 0.05,
  cutMinMinutes: 10,
  suspectFlowLpm: 4,
  suspectMinMinutes: 5,
  restoreWatchMinutes: 30,
  supplyDropRatio: 0.7,
  supplyDropMinMinutes: 3,
  supplyCriticalRatio: 0.3,
  supplyOkRatio: 0.85,
  supplyOkMinutes: 2,
  cooldownMinutes: 15,
  // Ligne de base de pression (bar) : médiane par heure locale, 14 jours de seed
  baseline: [
    3.7, 3.8, 3.8, 3.8, 3.8, 3.6, 3.1, 2.9, 3.0, 3.3, 3.4, 3.3,
    3.2, 3.3, 3.4, 3.4, 3.3, 3.2, 3.1, 3.2, 3.4, 3.5, 3.6, 3.7,
  ],
};

export const CAPTEURS = [
  { id: "P0", type: "pressure", zone: "entree", etage: null, label: "Pression · entrée du bâtiment" },
  { id: "F1", type: "flow", zone: "etage", etage: 1, label: "Débit · étage 1" },
  { id: "F2", type: "flow", zone: "etage", etage: 2, label: "Débit · étage 2" },
  { id: "F3", type: "flow", zone: "etage", etage: 3, label: "Débit · étage 3" },
  { id: "F4", type: "flow", zone: "etage", etage: 4, label: "Débit · étage 4" },
];

// Comptes de démonstration (mock). Le hachage bcrypt et le JWT sont côté serveur : jamais ici.
export const UTILISATEURS = [
  { id: "u1", nom: "Emna", email: "admin@aquaguard.tn", mdp: "Admin123!", role: "admin", etage: null, actif: true },
  { id: "u2", nom: "Sarah Kim", email: "concierge@aquaguard.tn", mdp: "Concierge123!", role: "concierge", etage: null, actif: true },
  { id: "u3", nom: "Amira Benali", email: "habitant3@aquaguard.tn", mdp: "Habitant123!", role: "resident", etage: 3, actif: true },
  { id: "u4", nom: "Youssef Trabelsi", email: "habitant1@aquaguard.tn", mdp: "Habitant123!", role: "resident", etage: 1, actif: true },
  { id: "u5", nom: "Nour Gharbi", email: "habitant2@aquaguard.tn", mdp: "Habitant123!", role: "resident", etage: 2, actif: true },
  { id: "u6", nom: "Hedi Maatoug", email: "habitant4@aquaguard.tn", mdp: "Habitant123!", role: "resident", etage: 4, actif: true },
];

export const COMPTES_DEMO = [
  { libelle: "Admin", email: "admin@aquaguard.tn", mdp: "Admin123!" },
  { libelle: "Concierge", email: "concierge@aquaguard.tn", mdp: "Concierge123!" },
  { libelle: "Habitant · étage 3", email: "habitant3@aquaguard.tn", mdp: "Habitant123!" },
];

// Historique : l'incident réel du 27 novembre 2026 (CDC §3.1), sans trace à l'époque
export const ALERTES_HISTORIQUE = [
  {
    id: "AG-0000",
    etage: null,
    sensorId: "P0",
    type: "WATER_CUT",
    severity: "warning",
    status: "resolue",
    conditionActive: false,
    openedAt: Date.UTC(2026, 10, 27, 17, 20),
    acknowledgedBy: "Sarah Kim",
    acknowledgedAt: Date.UTC(2026, 10, 27, 17, 35),
    resolvedAt: Date.UTC(2026, 10, 27, 21, 10),
    resolvedBy: "Sarah Kim",
    resolutionNote: "Coupure générale et fuite devant le bâtiment. Service rétabli après remplacement des pompes.",
    details: { historique: true },
  },
];
