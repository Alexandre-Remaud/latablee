# Mise en ligne

Le site tourne sur le même serveur que [cine-diary](https://github.com/Alexandre-Remaud/cine-diary/blob/main/server/README.md), avec la même commande `site`. `example.com` remplace ici le vrai domaine.

## Installation

Il faut un enregistrement DNS `A` du sous-domaine vers le serveur, et une première image publiée puis rendue publique dans les réglages du paquet sur GitHub.

```sh
git clone https://github.com/Alexandre-Remaud/latableedecarole.git
sudo site add latableedecarole recettes.example.com latableedecarole/server
```

`JWT_SECRET` est demandé une fois : colle le résultat de `openssl rand -hex 32`. L'adresse donnée ici devient `FRONTEND_URL`.

`MAIL_ADDRESS` et `MAIL_PASSWORD` sont l'adresse et le mot de passe de la boîte OVH qui envoie les emails (confirmation d'adresse, mot de passe oublié). Le mot de passe ne doit pas contenir d'apostrophe. Tant qu'ils ne sont pas donnés, le site marche sans email : les comptes s'ouvrent sans confirmation, et « Mot de passe oublié » répond que l'envoi n'est pas disponible.

`ANTHROPIC_API_KEY` et `RECIPE_PHOTOS_EMAIL` servent à remplir une recette à partir de sa photo : la clé API de la [console Claude](https://platform.claude.com), et l'adresse du seul compte du site qui peut s'en servir, puisque chaque photo est payante. Pour se passer de cette fonction, réponds `non` aux deux : le reste du site marche normalement.

## Mises à jour

Après une fusion sur `main`, la CI publie l'image sur le registre de GitHub. Le serveur la cherche toutes les deux minutes, et remet la version précédente si la nouvelle ne démarre pas en 90 secondes. L'image publiée est celle qui a été testée, et le dernier job de la CI (`Live`) attend que le site réponde avec cette version : il a besoin de la variable `SITE_URL` du dépôt (l'adresse du site). La publication est active tant que la variable `PUBLISH_IMAGE` du dépôt vaut `true`.

```sh
sudo site rollback latableedecarole
```

Un changement dans ce dossier ne part pas avec l'image : relance `site add`.

## Données et sauvegardes

- MongoDB n'est joignable que par le site. Ses données sont dans un volume Docker.
- Le serveur met MongoDB à jour chaque nuit, dans la version 7.0 donnée par `compose.yaml`, et remet la précédente si la nouvelle ne démarre pas.
- Les photos sont dans `/srv/sites/latableedecarole/data/uploads`. Le stockage S3 reste possible, mais n'est pas nécessaire ici.
- La base et les photos sont copiées toutes les heures dans `/srv/sites/latableedecarole/backups`, et gardées une semaine. Le serveur les envoie ensuite ailleurs, chiffrées, si `site backup-setup` a été fait.
- Une base sans aucun compte n'est pas copiée : sur un serveur réinstallé, elle cacherait les vraies copies.
- `sudo site restore-test latableedecarole` restaure la dernière copie envoyée, à part et sans toucher au site, puis compare son contenu avec le site.
- Une alerte part si aucune copie n'a réussi depuis 3 heures (date de `backups/.last-success`), ou si le disque est plein à 80 %. Sous 5 Go libres, le site refuse les nouveaux contenus, mais reste lisible.

```sh
sudo site restore latableedecarole            # liste les copies
sudo site restore latableedecarole <copie>    # en remet une, après avoir copié la base actuelle
```
