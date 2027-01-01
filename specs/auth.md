# Authentification & Utilisateurs

## Statut
done

## Description
Système d'authentification complet avec inscription, connexion, rafraîchissement de tokens et déconnexion. Gestion des rôles (USER, ADMIN) pour le contrôle d'accès aux ressources. Les tokens JWT sont stockés dans des cookies httpOnly pour la sécurité.

## User Stories

- En tant que visiteur, je veux créer un compte afin d'accéder aux fonctionnalités réservées aux utilisateurs connectés.
- En tant que visiteur, je veux me connecter avec mon email et mot de passe afin d'accéder à mon compte.
- En tant que visiteur, je veux confirmer mon adresse par email afin d'ouvrir mon compte.
- En tant que visiteur, je veux recevoir un lien par email afin de remplacer un mot de passe oublié.
- En tant qu'utilisateur connecté, je veux que ma session soit maintenue automatiquement afin de ne pas avoir à me reconnecter fréquemment.
- En tant qu'utilisateur connecté, je veux me déconnecter afin de sécuriser mon compte.
- En tant qu'utilisateur connecté, je veux consulter mon profil afin de vérifier mes informations.

## Règles métier

- L'email doit être unique, normalisé en minuscules et trimé.
- Le mot de passe doit contenir au moins 8 caractères, avec au moins une majuscule, une minuscule et un chiffre.
- Le nom doit contenir entre 2 et 100 caractères.
- Le rôle par défaut à l'inscription est USER.
- Seul un mécanisme interne/admin peut attribuer le rôle ADMIN (pas de self-promotion).
- Les refresh tokens sont hachés (SHA-256) côté serveur : bcrypt ne lit que 72 octets, soit le début commun à tous les tokens d'un utilisateur.
- Un refresh token est invalidé à chaque rotation (single-use).
- Chaque token porte un `type` (`access` ou `refresh`) : un refresh token n'est jamais accepté comme token d'accès.
- Le changement de mot de passe invalide toutes les sessions et en ouvre une nouvelle pour l'appareil courant.
- Les requêtes d'écriture dont l'origine n'est pas `FRONTEND_URL` sont refusées (403).
- On peut être connecté sur plusieurs appareils : se connecter sur l'un ne déconnecte pas les autres.
- La déconnexion invalide tous les refresh tokens de l'utilisateur.
- Un nouveau compte ne s'ouvre qu'une fois l'adresse confirmée, avec un lien valable 24 heures. Les comptes créés avant cette règle restent ouverts.
- Le lien de mot de passe oublié est valable une heure. Il confirme aussi l'adresse, ferme toutes les sessions et annule les autres liens.
- Un lien ne sert qu'une fois, un nouveau remplace le précédent, et seul son SHA-256 est gardé.
- Demander un lien ne dit jamais si un compte existe.
- Au plus 3 emails par adresse et 60 en tout par heure.
- Si l'envoi d'emails n'est pas réglé en production, les comptes s'ouvrent sans confirmation.
- Le rate limiting sur les endpoints auth est de 10 requêtes/minute.

## Modèles de données

### User
| Champ      | Type     | Contraintes                          |
| ---------- | -------- | ------------------------------------ |
| _id        | ObjectId | PK, auto                             |
| email      | string   | unique, required, lowercase, trimmed |
| emailVerified | boolean | optional, `false` tant que l'adresse reste à confirmer |
| password   | string   | required, bcrypt hashé (10 rounds)   |
| name       | string   | required, 2-100 chars                |
| role       | enum     | USER \| ADMIN, default: USER         |
| createdAt  | Date     | auto (timestamps)                    |
| updatedAt  | Date     | auto (timestamps)                    |

### RefreshToken
| Champ     | Type     | Contraintes                              |
| --------- | -------- | ---------------------------------------- |
| userId    | ObjectId | ref: User, required                      |
| token     | string   | haché en SHA-256, unique, indexé         |
| expiresAt | Date     | required, TTL index (expireAfterSeconds: 0) |

### AccountLink
| Champ     | Type     | Contraintes                                     |
| --------- | -------- | ----------------------------------------------- |
| userId    | ObjectId | ref: User, required, indexé                     |
| purpose   | enum     | confirm-email \| reset-password                 |
| email     | string   | adresse qui a reçu le lien                      |
| tokenHash | string   | SHA-256, unique                                 |
| expiresAt | Date     | required, TTL index (expireAfterSeconds: 0)     |

## Endpoints API

### POST /auth/register
- **Auth** : public (rate limited 10/min)
- **Body** : `{ email: string, password: string, name: string }`
- **Réponse 201** : `{ user: { id, email, name, role }, accessToken, refreshToken }` + cookies
- **Réponse 201, adresse à confirmer** : `{ confirmationSent: true }`, sans cookie
- **Erreurs** : 400 (validation), 409 (email déjà utilisé), 429 (trop d'emails), 503 (email non envoyé, le compte n'est pas créé)

### POST /auth/login
- **Auth** : public (rate limited 10/min)
- **Body** : `{ email: string, password: string }`
- **Réponse 200** : `{ user: { id, email, name, role }, accessToken, refreshToken }` + cookies
- **Erreurs** : 400 (validation), 401 (credentials invalides), 403 (adresse à confirmer)

### POST /auth/forgot-password et POST /auth/resend-confirmation
- **Auth** : public (rate limited 5/min)
- **Body** : `{ email: string }`
- **Réponse 200** : `{ message }`, la même que le compte existe ou non
- **Erreurs** : 400 (validation), 503 (envoi d'emails non réglé)

### POST /auth/reset-password
- **Auth** : public (rate limited 10/min)
- **Body** : `{ token: string, password: string }`
- **Réponse 200** : `{ message }`
- **Erreurs** : 400 (validation, lien invalide, expiré ou déjà utilisé)

### POST /auth/confirm-email
- **Auth** : public (rate limited 10/min)
- **Body** : `{ token: string }`
- **Réponse 200** : `{ message }`
- **Erreurs** : 400 (lien invalide, expiré ou déjà utilisé)

### POST /auth/refresh
- **Auth** : public (rate limited 10/min)
- **Source** : cookie `refresh_token`
- **Réponse 200** : `{ message }` + nouveaux cookies (access_token, refresh_token)
- **Erreurs** : 401 (token invalide ou expiré)

### POST /auth/logout
- **Auth** : protégé (JWT requis)
- **Réponse 200** : `{ message }` + cookies vidés
- **Effet** : supprime tous les refresh tokens de l'utilisateur

### GET /auth/me
- **Auth** : protégé (JWT requis)
- **Réponse 200** : `{ id, email, role }`

## Frontend

### Page Login (`/login`)
- Formulaire email + mot de passe validé par Zod
- Messages d'erreur serveur affichés
- Lien vers la page d'inscription
- Redirection après connexion réussie

### Page Register (`/register`)
- Formulaire email + mot de passe + nom validé par Zod
- Validation côté client (force du mot de passe)
- Lien vers la page de connexion
- Redirection après inscription réussie

### Pages `/forgot-password`, `/reset-password?token=` et `/confirm-email?token=`
- Demande du lien, choix du nouveau mot de passe, confirmation de l'adresse
- La confirmation attend un clic : certaines messageries ouvrent d'elles-mêmes les liens reçus

### Composants auth
- **AuthProvider** : contexte React qui restore la session au montage via `GET /auth/me`
- **apiFetch()** : sur une réponse 401, renouvelle la session puis rejoue la requête
- **RequireAuth** : redirige vers `/login` les pages réservées aux utilisateurs connectés
- **useAuth()** : hook exposant `user`, `isLoading`, `login()`, `register()`, `logout()`
- **Layout** : affiche Login/Register si déconnecté, menu utilisateur + bouton déconnexion si connecté

### Gestion des cookies
| Cookie        | Durée    | Flags                                    |
| ------------- | -------- | ---------------------------------------- |
| access_token  | 15 min   | httpOnly, secure (prod), sameSite: lax (dev) / none (prod) |
| refresh_token | 7 jours  | httpOnly, secure (prod), sameSite: lax (dev) / none (prod) |

## Critères d'acceptance

- [ ] Un utilisateur peut s'inscrire avec un email unique, un mot de passe fort et un nom.
- [ ] Un utilisateur peut se connecter et reçoit des cookies JWT valides.
- [ ] Les cookies sont httpOnly et secure en production.
- [ ] Le refresh token est rotatif : l'ancien est invalidé quand un nouveau est émis.
- [ ] La déconnexion supprime tous les refresh tokens et vide les cookies.
- [ ] Les endpoints auth sont limités à 10 req/min.
- [ ] Un mot de passe faible est rejeté côté client et côté serveur.
- [ ] Le profil retourne les infos de l'utilisateur connecté.
- [ ] Un utilisateur non connecté ne peut pas accéder aux routes protégées.

## Dépendances

Aucune (module fondation).
