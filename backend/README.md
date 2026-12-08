# AquaGuard : backend

Node.js + Express + MongoDB (Mongoose). Authentification JWT (`Authorization: Bearer`), rôles `resident`, `concierge`, `admin`.

## Lancer
1. Démarrer MongoDB (service local) ; créer `.env` : `PORT`, `MONGO_URI`, `CLIENT_URL`, `JWT_SECRET` (48 octets aléatoires), `JWT_EXPIRES_IN`, `ALLOW_ADMIN_SIGNUP`.
2. `npm install`
3. `npm run seed` (efface et recrée bâtiment, 5 capteurs, comptes de démo, alerte historique)
4. `npm run dev` puis ouvrir `http://localhost:5000/api/health`

## Routes
| Méthode | Route | Accès |
|---|---|---|
| POST | /api/auth/signup, /api/auth/login | public |
| GET | /api/alerts, /api/alerts/:id | connecté (un habitant : son étage + alertes de bâtiment) |
| POST, PUT | /api/alerts, /api/alerts/:id | concierge, admin |
| DELETE | /api/alerts/:id | admin |
| GET, POST, PUT, DELETE | /api/users, /api/users/:id | admin |
| GET | /api/building | connecté |
| POST | /api/ingest (en-tête `x-api-key`) | capteur |

## Démo : le simulateur envoie des relevés à la vraie API
`npm run simulate -- nuit_de_coupure` (ou `baisse_progressive`, `chute_brutale`). Les alertes sont calculées par le moteur, jamais écrites à la main.
