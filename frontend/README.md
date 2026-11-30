# AquaGuard — frontend (React + Vite)

Frontend seul du CDC AquaGuard v4.0. **Aucun backend** : un store local simule les 5 capteurs
(1 pression d'entrée + 4 débits d'étage), exécute le moteur de détection (R6, R1, R2) et émet les alertes.

## Lancer

```bash
npm install
npm run dev          # http://localhost:5173
npm run test:engine  # teste le moteur sur des séries synthétiques
npm run lint
npm run build
```

## Comptes de démonstration

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Admin | admin@aquaguard.tn | Admin123! |
| Concierge | concierge@aquaguard.tn | Concierge123! |
| Habitant (étage 3) | habitant3@aquaguard.tn | Habitant123! |

Code d'invitation pour l'inscription : `AG-FOYER-2026`.

## Démo (admin, page /demo)

`nuit_de_coupure` : la pression décline, SUPPLY_DROP apparaît, les 4 étages passent en coupure à 02:00,
l'eau revient, le remplissage simultané ne déclenche rien, puis SUSPECT_RESTORE (critical) à l'étage 3.
Prendre en charge, résoudre avec une note : le robinet se ferme dans la simulation.

## Conventions du prof (TuniShop)

React 19 + Vite + Tailwind v4, composants et variables en français, `styles.js` pour les classes partagées,
`ThemeContext` + `useToggle` (mode sombre par la classe `dark`), `useState`, `useReducer`, `useMemo`,
`useEffect` avec nettoyage, `useRef`, `useContext`, formulaires contrôlés, React Router.

## Architecture

```
src/
  engine/     evaluate.js (fonctions pures R6/R1/R2), scenarios.js (simulateur, graine fixe), selecteurs.js
  context/    AuthProvider (session, rôles), BuildingProvider (useReducer : relevés -> moteur -> alertes)
  api/        client.js + auth.js : seule frontière réseau (mock tant que VITE_API_URL est vide)
  components/ Layout, RoutePrivee, CarteEtage, LigneAlerte, CourbeLive, BandeauPrealerte, ...
  pages/      Login, Register, Building, Alerts, Dashboard, Users, Demo
```

## Passage au backend

- `VITE_API_URL=http://localhost:4000` désactive les mocks de `api/auth.js` (appels `fetch` avec `credentials: "include"`).
- **bcrypt, JWT, cookie httpOnly, zod, filtrage par bâtiment (anti-IDOR) : côté serveur uniquement.**
  Le frontend ne hache rien et ne lit jamais le rôle depuis un formulaire. Les mots de passe de `data/seed.js`
  sont des données de démonstration, à supprimer avec le mock.
- `BuildingProvider` sera remplacé par `GET /api/building`, `GET /api/alerts` et Socket.io
  (`reading:new`, `alert:new`, `alert:updated`). Le moteur `engine/evaluate.js` se déplace tel quel côté Node.

## Écarts assumés avec le CDC

- R1 ne compte le débit nul que si la pression d'entrée est sous 30 % de la base (sinon « robinets fermés »).
- Utilisateurs : pas de désactivation de compte (F20, Should).
- Le dashboard habitant n'a pas de courbe 24 h agrégée (F16 viendra avec `/api/consumption`).
