# Déploiement — Snack Ti Payet

> [!NOTE]
> D1 est créée en juridiction UE et son schéma est appliqué. Le Worker est déployé sur [`snack-ti-payet.snack-ti-payet.workers.dev`](https://snack-ti-payet.snack-ti-payet.workers.dev). Les secrets Cloudflare Access sont configurés. Sans session, `/admin` et les API gérant redirigent vers Access (`302`). Le gérant confirme sa connexion via Google ; l’accès authentifié aux commandes et au catalogue ainsi que la recette complète restent à valider.

Ti Payet Food est un projet fictif. « Production » désigne ici l'environnement technique principal. La consultation du menu reste publique ; le panier, les commandes et la collecte de coordonnées client sont désactivés dans les deux environnements.

Depuis la version du 18 décembre 2026, les deux environnements publics n'affichent que le menu et les fiches repas. Aucun panier ni formulaire client n'est fourni ; le Worker refuse `POST /api/orders` avec HTTP `410` sans lire les coordonnées.

## Sommaire

- [1. Préparer en local](#1-préparer-en-local)
- [2. Créer la base Cloudflare](#2-créer-la-base-cloudflare)
- [Environnement de démonstration](#environnement-de-démonstration)
- [3. Protéger l'espace gérant](#3-protéger-lespace-gérant)
- [4. Déployer manuellement](#4-déployer-manuellement)
- [5. Contrôles avant ouverture](#5-contrôles-avant-ouverture)

---

## 1. Préparer en local

Prérequis : Node.js récent, npm, Git et un compte Cloudflare gratuit.

```powershell
npm install
npm run db:local
npm run db:seed:local
npm run dev
```

Le seed contient trois exemples fictifs ; il est uniquement local. L'espace gérant local contourne Access pour faciliter le développement. Il ne faut jamais activer ce contournement dans un build de production : Vite retire cette branche du build.

Commandes utiles :

| Commande | Effet |
| :--- | :--- |
| `npm run build` | Vérifie les types et construit le Worker et les fichiers statiques. |
| `npm run db:local` | Applique les migrations à la base locale persistée dans `.cloudflare/state`. |
| `npm run db:seed:local` | Insère les plats de démonstration dans la base locale. |
| `npm run db:seed:demo` | Insère les plats fictifs dans la base D1 réservée à la démo. |
| `npm run db:remote` | Applique les migrations à la base distante ; nécessite la connexion Cloudflare. |
| `npm run deploy` | Construit puis déploie sur Cloudflare ; à lancer explicitement après configuration. |

## 2. Créer la base Cloudflare

1. Se connecter au compte avec `npx wrangler login`.
2. La base `ti-payet-db` de ce compte existe déjà. Pour la recréer dans un autre compte, créer D1 en juridiction UE :

   ```powershell
   npm run db:create
   ```

3. Après la création dans un autre compte, copier l'identifiant affiché dans les deux fichiers :
   - `cloudflare.config.ts` : remplacer l'`id` de `bindings.d1`.
   - `deployment/wrangler.jsonc` : remplacer `database_id`.

   Ces deux valeurs doivent être identiques. `cloudflare.config.ts` sert au build Vite ; `deployment/wrangler.jsonc` fournit à Wrangler le bundle, les assets et le chemin des migrations.

4. Appliquer le schéma vide à la base distante (déjà fait pour la base de ce compte) :

   ```powershell
   npm run db:remote
   ```

Ne pas exécuter `npm run db:seed:local` contre la base distante. Les plats d'exemple et allergènes ne sont pas ceux du snack.

### Environnement de démonstration

La démo utilise des ressources isolées de la production :

| Ressource | Valeur |
| :--- | :--- |
| Worker | `snack-ti-payet-demo` |
| URL | <https://snack-ti-payet-demo.snack-ti-payet.workers.dev> |
| Base D1 | `ti-payet-demo-db` (`2d45f223-e48a-4e3e-bc34-035d31ae4142`) |
| Configuration Wrangler | `deployment/wrangler.demo.jsonc` |
| QR code client de démo | [PNG à imprimer](./assets/qr-ti-payet-demo.png) · [SVG vectoriel](./assets/qr-ti-payet-demo.svg) |

Le schéma et trois plats fictifs ont été chargés dans la base de démo. Les chemins `/admin*` et `/api/admin/*` sont protégés par Cloudflare Access ; les requêtes sans session redirigent vers Access (`302`). Le gérant confirme pouvoir se connecter via Google ; la consultation du catalogue après connexion reste à valider. Les deux environnements publics n'ont pas de panier ni de formulaire client ; toute requête `POST /api/orders` est refusée (`410`) sans créer d'enregistrement.

**QR code de l'environnement technique principal :** [PNG à imprimer](./assets/qr-ti-payet-production.png) · [SVG vectoriel](./assets/qr-ti-payet-production.svg). Il ouvre le Worker public `snack-ti-payet.snack-ti-payet.workers.dev` pour la présentation du projet. Ne pas le distribuer comme QR code d'un commerce réel.

Pour réinitialiser les trois fiches démo sans toucher à la production, exécuter `npm run db:seed:demo`. La commande est idempotente et ne supprime pas les commandes passées dans la base démo.

Déploiement manuel de cet environnement après le build :

```powershell
npx wrangler d1 migrations apply ti-payet-demo-db --remote --config deployment/wrangler.demo.jsonc
npx wrangler deploy --config deployment/wrangler.demo.jsonc --no-bundle
```

## 3. Protéger l'espace gérant

Dans Cloudflare Zero Trust, l'application Access auto-hébergée doit autoriser uniquement l'adresse e-mail du gérant. Elle protège les chemins suivants sur les hôtes de production et de démo :

| Chemin | Accès |
| :--- | :--- |
| `/admin*` | Gérant autorisé uniquement |
| `/api/admin/*` | Gérant autorisé uniquement |

Utiliser le fournisseur Google configuré dans Access et vérifier que l'adresse Google correspond à la règle autorisée. Enregistrer les valeurs comme secrets du Worker pour ne pas versionner l'adresse du gérant :

| Variable | Valeur |
| :--- | :--- |
| `ACCESS_TEAM_DOMAIN` | URL HTTPS de l'équipe, par exemple `https://mon-equipe.cloudflareaccess.com`. Secret configuré séparément sur les Workers protégés. |
| `ACCESS_AUD` | Audience de l'application Access. Secret configuré séparément sur les Workers protégés. |
| `ADMIN_EMAIL` | Adresse e-mail exacte autorisée pour le gérant. Conservée comme secret sur chaque Worker et non versionnée. |

```powershell
npx wrangler secret put ACCESS_TEAM_DOMAIN
npx wrangler secret put ACCESS_AUD
npx wrangler secret put ADMIN_EMAIL
```

Pour un nouveau compte ou un remplacement de secret, chaque commande demande la valeur dans le terminal. Les secrets sont conservés sur Cloudflare et ne sont pas ajoutés à Git.

Le Worker vérifie la signature et les claims du JWT Access en plus de la règle de chemin. Ne rendez jamais les API `/api/admin/*` accessibles sans cette protection.

## 4. Déployer manuellement

1. Revoir l'identifiant D1 dans les deux configurations et les valeurs Access.
2. Lancer `npm run deploy` depuis la branche voulue ; le script construit puis déploie le bundle Wrangler.
3. Ouvrir l'URL `https://snack-ti-payet.snack-ti-payet.workers.dev` et exécuter le [cahier de recette](./07-cahier-de-recette.md) : menu, commande, refus hors horaires, accès gérant autorisé et refus d'une adresse non autorisée.
4. Ajouter des fiches fictives depuis `/admin/menu`, puis contrôler le flux sur `/admin`.

Le dépôt ne configure pas de déploiement automatique GitHub. Un push Git ne republie donc pas le site ; le déploiement est une commande manuelle. Le sous-domaine `workers.dev` ne nécessite pas d'achat de domaine.

## 5. Contrôles avant réactivation des commandes

- Garder les menus, prix, photos et allergènes fictifs dans ces environnements. La version actuelle ne demande ni ne stocke de coordonnées client.
- La durée de conservation des données de test est fixée à 30 jours ; la recette de la purge automatique reste à exécuter.
- Ajouter une mesure anti-abus et définir une procédure de secours avant toute éventuelle transformation en vrai service.
- Tester l'accès Access depuis un navigateur connecté et un navigateur non autorisé.
- Surveiller les quotas gratuits et vérifier régulièrement l'onglet de facturation Cloudflare. Le plan gratuit peut refuser des requêtes une fois ses quotas atteints.
- Si les commandes sont réactivées, vérifier la collecte, la durée de conservation et l'information des clients avant l'ouverture.
