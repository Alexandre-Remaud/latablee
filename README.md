# La tablée

Application web de partage de recettes de cuisine.

## Stack technique

- **Frontend** : React 19, TypeScript, Vite, TanStack Router, Tailwind CSS 4
- **Backend** : NestJS, Mongoose, MongoDB
- **Auth** : JWT (cookies httpOnly), refresh token rotation
- **Tests** : Vitest + Testing Library (frontend), Jest (backend)
- **Monorepo** : pnpm workspaces

## Prérequis

- Node.js >= 24.9 (26 dans la CI et en production)
- pnpm >= 9
- MongoDB (local ou distant)

## Installation

```bash
pnpm install
```

## Configuration

Copier le fichier d'exemple et adapter les valeurs :

```bash
cp backend/.env.example backend/.env
```

Variables d'environnement backend :

| Variable | Description | Exemple |
|---|---|---|
| `MONGO_URI` | URI MongoDB | `mongodb://localhost:27017/chezcarole_dev` |
| `PORT` | Port du serveur | `5000` |
| `JWT_SECRET` | Clé secrète JWT (min 32 chars) | `your-super-secret-key-at-least-32-characters-long` |
| `FRONTEND_URL` | URL du frontend (CORS) | `http://localhost:5173` |
| `BACKEND_URL` | URL de l'API, avec son chemin s'il y en a un | `http://localhost:5000` |
| `FRONTEND_DIR` | Dossier du frontend compilé, à servir avec l'API (image de production) | |
| `TRUST_PROXY` | Nombre de proxys devant l'API, pour limiter les requêtes par visiteur | `0` |
| `SMTP_HOST` | Serveur d'envoi des emails, en TLS. Sans les trois variables d'email, ils s'affichent dans la console en développement | `smtp.example.com` |
| `SMTP_PORT` | Port de ce serveur | `465` |
| `MAIL_ADDRESS` | Boîte qui envoie les emails | `contact@example.com` |
| `MAIL_PASSWORD` | Mot de passe de cette boîte | |
| `ANTHROPIC_API_KEY` | Clé de l'API Claude, pour remplir une recette à partir de sa photo. Facultative | `sk-ant-...` |
| `RECIPE_PHOTOS_EMAIL` | Adresse du seul compte qui peut faire lire une photo | `moi@example.com` |

Le frontend utilise `VITE_API_URL` (défaut : `http://localhost:5000`).

## Lancer le projet

```bash
# Backend (port 5000)
cd backend && pnpm start:dev

# Frontend (port 5173)
cd frontend && pnpm dev
```

## Données de démo

```bash
cd backend && pnpm seed
```

Cette commande vide la base avant de la remplir. Elle ne fonctionne que sur une MongoDB locale, hors production.

## Tests

```bash
# Tous les tests
pnpm test

# Backend uniquement
cd backend && pnpm test

# Frontend uniquement
cd frontend && pnpm test
```

### Dans un navigateur, sur l'image de production

Avec Docker, et une fois `pnpm exec cypress install` lancé dans `frontend` :

```bash
docker build -t latableedecarole .
cd frontend && pnpm test:e2e
```

Le site tourne comme sur le serveur, avec une base vide. Le test crée un compte et une recette avec sa photo, puis vérifie qu'une sauvegarde se restaure.

## CI et mise en ligne

- **CI** : types, lint, format, tests, build et audit du backend et du frontend, puis test de l'image dans un navigateur.
- **Fusion** : une PR dont la CI est verte est fusionnée toute seule, sauf si elle est en brouillon ou touche à un sujet sensible (connexion, données, réglages, CI, serveur). Les règles sont dans `.github/scripts/needs-review.mjs`.
- **Mise en ligne** : chaque fusion sur `main` publie une image, que le serveur installe tout seul. Voir [server/README.md](server/README.md).

## Lint

```bash
pnpm lint
```
