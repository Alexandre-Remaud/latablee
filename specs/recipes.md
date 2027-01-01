# Gestion des recettes

## Statut
done

## Description
CRUD complet pour les recettes de cuisine. Les utilisateurs connectés peuvent créer des recettes avec ingrédients et étapes. La consultation est publique. Seul le propriétaire ou un admin peut modifier/supprimer une recette. Les recettes sont filtrables par catégorie, recherchables par titre, et paginées.

## User Stories

- En tant que visiteur, je veux parcourir les recettes afin de trouver de l'inspiration culinaire.
- En tant que visiteur, je veux filtrer les recettes par catégorie (entrée, plat, dessert, etc.) afin de trouver un type de plat précis.
- En tant que visiteur, je veux rechercher une recette par son titre afin de retrouver une recette spécifique.
- En tant que visiteur, je veux consulter le détail d'une recette afin de voir les ingrédients et étapes.
- En tant qu'utilisateur connecté, je veux créer une recette avec ingrédients et étapes afin de la partager.
- En tant que propriétaire d'une recette, je veux la modifier afin de corriger ou améliorer son contenu.
- En tant que propriétaire d'une recette ou admin, je veux supprimer une recette afin de retirer du contenu obsolète.

## Règles métier

- Une recette doit avoir au moins 1 ingrédient et 1 étape.
- Le titre est limité à 150 caractères, la description à 2000 caractères.
- Le `cookTime` est auto-calculé à partir de la somme des durées des étapes (pre-save hook Mongoose).
- Les catégories autorisées : appetizer, starter, main_course, side_dish, dessert, snack, beverage, sauce.
- Les difficultés autorisées : easy, medium, hard.
- Les unités de durée : min, sec. Les unités de température : C, F.
- La recherche par titre est case-insensitive (regex échappé pour éviter ReDoS).
- La pagination est limitée à 100 résultats max par page (défaut : 20).
- Seul le propriétaire ou un admin peut modifier/supprimer une recette.
- Les champs modifiables sont whitelistés côté service (title, description, ingredients, steps, imageUrl, prepTime, cookTime, servings, difficulty, category).
- Un brouillon (`isDraft`) n'est visible que par son auteur, même pour un admin. Il est absent des listes, de la recherche, des profils, des tags, des collections, des favoris, des avis, des menus et des listes de courses. Toute requête qui montre des recettes à d'autres que leur auteur utilise `PUBLISHED` (`recipe.entity.ts`).
- Seul le titre est obligatoire pour un brouillon. La description, un ingrédient et une étape sont exigés à la publication.
- À la publication, `createdAt` prend la date du jour. Une recette publiée ne peut pas redevenir un brouillon.
- Les IDs sont validés au format ObjectId avant toute opération.

## Modèles de données

### Recipe
| Champ       | Type         | Contraintes                                 |
| ----------- | ------------ | ------------------------------------------- |
| _id         | ObjectId     | PK, auto                                    |
| title       | string       | required, max 150                            |
| description | string       | required, max 2000                           |
| ingredients | Ingredient[] | required, min 1                              |
| steps       | Step[]       | required, min 1                              |
| imageUrl    | string       | optional, URL valide                         |
| prepTime    | number       | optional, min 0, default 0                   |
| cookTime    | number       | optional, auto-calculé depuis steps, default 0 |
| servings    | number       | optional, min 1, max 100, default 4          |
| difficulty  | enum         | easy \| medium \| hard, optional             |
| category    | enum         | appetizer \| starter \| main_course \| side_dish \| dessert \| snack \| beverage \| sauce, optional |
| isDraft     | boolean      | optional, default false (absent sur les anciennes recettes) |
| userId      | ObjectId     | ref: User, required                          |
| createdAt   | Date         | auto (timestamps)                            |
| updatedAt   | Date         | auto (timestamps)                            |

### Ingredient (sous-document)
| Champ    | Type   | Contraintes           |
| -------- | ------ | --------------------- |
| name     | string | required, max 150     |
| quantity | number | required, min 0       |
| unit     | string | required              |

### Step (sous-document)
| Champ           | Type   | Contraintes                    |
| --------------- | ------ | ------------------------------ |
| order           | number | required, min 1                |
| instruction     | string | required, max 2000             |
| duration        | number | optional, min 0                |
| durationUnit    | enum   | min \| sec, optional           |
| temperature     | number | optional, min 0                |
| temperatureUnit | enum   | C \| F, optional               |
| note            | string | optional, max 500              |

## Endpoints API

### GET /recipes
- **Auth** : public
- **Query params** : `category?`, `search?`, `skip?` (default 0), `limit?` (default 20, max 100)
- **Réponse 200** : `{ data: Recipe[], total: number }`
- **Tri** : `sort=date` (par défaut, createdAt descendant) ou `sort=rating` (note moyenne, puis nombre d'avis)
- **Filtres** : catégorie exacte, titre regex case-insensitive

### GET /recipes/:id
- **Auth** : public
- **Réponse 200** : `Recipe`
- **Erreurs** : 400 (ID invalide), 401 (brouillon sans session), 404 (non trouvé, ou brouillon d'un autre)

### GET /users/me/drafts
- **Auth** : protégé
- **Query params** : `skip?`, `limit?`
- **Réponse 200** : `{ data: Recipe[], total: number }`, les brouillons de l'utilisateur

### POST /recipes
- **Auth** : protégé (JWT requis)
- **Body** : `CreateRecipeDto` (title, description, ingredients, steps, imageUrl?, prepTime?, servings?, difficulty?, category?)
- **Réponse 201** : `Recipe` (userId auto-injecté depuis le JWT)
- **Erreurs** : 400 (validation), 401 (non connecté)

### PATCH /recipes/:id
- **Auth** : protégé (propriétaire ou admin)
- **Body** : `UpdateRecipeDto` (partial)
- **Réponse 200** : `Recipe` mis à jour
- **Erreurs** : 400 (validation/ID invalide), 401 (non connecté), 403 (non autorisé), 404 (non trouvé)

### DELETE /recipes/:id
- **Auth** : protégé (propriétaire ou admin)
- **Réponse 200** : `Recipe` supprimée
- **Erreurs** : 400 (ID invalide), 401 (non connecté), 403 (non autorisé), 404 (non trouvé)

## Frontend

### Navigation par type de plat

- Ordinateur : menu du haut avec "Toutes", "Entrées", "Plats", "Desserts", et "Plus" pour apéritifs, accompagnements, collations, boissons et sauces
- Téléphone et tablette : les mêmes types sur une ligne à faire glisser, sur l'accueil et la liste
- Toujours affichée, même sans aucune recette

### Page Accueil (`/`)

- **Recette du jour** en grande photo, avec "Voir la recette" et "Cuisiner maintenant". Elle change chaque jour à minuit et tourne parmi 14 recettes avec photo : les mieux notées (4 et plus), complétées par les plus récentes
- **Rangées à faire défiler** : mieux notées, dernières recettes, prêt en 30 minutes, plats, entrées, desserts, boissons. Une rangée vide n'est pas affichée
- Sans aucune recette : message et bouton "Ajouter une recette" si connecté

### Page Liste (`/recipes`)
- Paramètres URL : `category`, `search`
- Pagination "Load More" (20 par page)
- Filtrage par catégorie via navigation (Entrées, Plats, Desserts, Plus...)
- Recherche par titre via barre de recherche dans le header
- Une seule barre : nombre de recettes, "Filtrer par tag" (tags repliés) et tri. La suppression se fait depuis la fiche

### Page Détail (`/recipes/:id`)
- Affichage complet : titre, description, badges (difficulté, portions, temps), ingrédients, étapes ordonnées
- Chaque étape affiche durée, température et notes si présents
- Labels d'unités en français
- Actions : courses, collection, partage, favori ; menu "Plus…" avec impression, PDF et, pour le propriétaire/admin, Modifier/Supprimer
- Brouillon : bandeau avec "Modifier" et "Publier", sans courses, collection, partage, favori ni avis. La liste est dans le profil, onglet "Mes brouillons"
- Dialog de confirmation avant suppression

### Page Création (`/recipes/add`)
- Formulaire react-hook-form + Zod
- Champs : titre, description, portions, temps de préparation, difficulté, catégorie
- Liste dynamique d'ingrédients (ajout/suppression, min 1) : nom, quantité, unité
- Liste dynamique d'étapes (ajout/suppression, min 1) : ordre, instruction, durée optionnelle, température optionnelle, note optionnelle
- Validation au submit
- "Enregistrer le brouillon" (aussi avec la touche Entrée) mène à la fiche, "Publier la recette" à l'accueil
- Toast de confirmation

### Page Édition (`/recipes/:id/edit`)
- Même formulaire que la création, pré-rempli depuis l'API
- Conversion API -> form data via `recipeToFormData`
- Guard d'auth : redirection vers login si non connecté
- Redirection vers le détail après succès
- Toast de confirmation

### Composants partagés
- **Form.tsx** : formulaire recette réutilisé en création et édition
- **IngredientField.tsx** : champ dynamique pour un ingrédient
- **StepField.tsx** : champ dynamique pour une étape
- **RecipeBadges.tsx** : badges difficulté, portions, temps
- **ConfirmDialog.tsx** : modal de confirmation de suppression

## Critères d'acceptance

- [ ] Un visiteur peut voir la liste des recettes sans être connecté.
- [ ] Un visiteur peut filtrer par catégorie et rechercher par titre.
- [ ] La pagination fonctionne avec "Load More" (20 par page).
- [ ] Un visiteur peut voir le détail complet d'une recette.
- [ ] Un utilisateur connecté peut créer une recette avec ingrédients et étapes.
- [ ] Le cookTime est auto-calculé depuis les durées des étapes.
- [ ] Un propriétaire peut modifier sa recette.
- [ ] Un admin peut modifier/supprimer n'importe quelle recette.
- [ ] Un utilisateur non-propriétaire non-admin ne peut pas modifier/supprimer.
- [ ] La suppression affiche un dialog de confirmation.
- [ ] Les validations côté client et serveur rejettent les données invalides.
- [ ] La recherche est case-insensitive et protégée contre ReDoS.

## Dépendances

- [auth.md](auth.md) : la création, modification et suppression nécessitent l'authentification.
