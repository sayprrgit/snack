# Spécifications techniques — Snack Ti Payet

> [!NOTE]
> L'environnement technique principal est en ligne sur le sous-domaine gratuit Cloudflare et sa base D1 en juridiction UE est initialisée. Il s'agit d'un projet scolaire fictif, sans activité de vente réelle. La démo possède un Worker et une base D1 distincts. Cloudflare Access protège les espaces gérant ; l'accès authentifié aux commandes et au catalogue reste à valider.
>
> Dans les deux environnements, la version publique est en lecture seule : les formulaires et commandes client sont retirés, et `POST /api/orders` renvoie `410` avant de lire ou stocker le corps de la requête.

## Sommaire

- [1. Objectif et périmètre](#1-objectif-et-périmètre)
- [2. Technologies en place](#2-technologies-en-place)
  - [Pourquoi ces choix](#pourquoi-ces-choix)
- [3. Architecture](#3-architecture)
- [4. Données et échanges](#4-données-et-échanges)
- [5. Sécurité et données personnelles](#5-sécurité-et-données-personnelles)
- [6. Coût et limites gratuites](#6-coût-et-limites-gratuites)
- [7. Configuration restante](#7-configuration-restante)

---

## 1. Objectif et périmètre

Le client consulte le menu sans compte, choisit parmi tous les plats affichés au même niveau et commande pendant les horaires autorisés. Il fournit uniquement son prénom, son nom et son téléphone ; il paie en espèces au retrait.

Le gérant consulte et met à jour les commandes du jour dans une interface protégée. La page se rafraîchit toutes les cinq secondes. Le client reçoit une confirmation à l'écran, sans page de suivi, code, notification, WhatsApp ni paiement en ligne.

## 2. Technologies en place

| Élément | Technologie | Rôle |
| :--- | :--- | :--- |
| Interface | **React, Vite et TypeScript** | Site responsive, parcours client et espace gérant. |
| Hébergement et API | **Cloudflare Workers Static Assets** | Sert le site et les routes API depuis le même Worker. |
| Base de données | **Cloudflare D1 (SQLite, UE)** | Stocke les plats, commandes et lignes de commande. |
| Photos | **BLOB dans D1**, JPG/PNG/WebP jusqu'à 1,5 Mo | Évite un service de stockage distinct pour le petit MVP. |
| Authentification gérant | **Cloudflare Access + vérification JWT dans le Worker** | Restreint l'espace gérant à l'adresse autorisée et protège aussi les API. |
| Mise à jour des commandes | **Polling HTTPS toutes les 5 secondes**, uniquement côté gérant | Aucun flux temps réel ni consultation client. |
| Développement / build | **Cloudflare Vite plugin + `cf` CLI** | Lance localement le Worker et construit l'application. |
| Déploiement / migrations | **Wrangler** | Déploie le bundle Vite préconstruit et applique les migrations D1 avec la session Cloudflare déjà utilisée. |

Le plugin Cloudflare pour Vite s'appuie sur `cf` pour le développement local et le build. Le déploiement passe par Wrangler (`wrangler deploy --no-bundle`) afin d'utiliser la session OAuth déjà autorisée pour la base D1, sans enregistrer un second jeton. [`deployment/wrangler.jsonc`](../deployment/wrangler.jsonc) indique le bundle et les assets générés par Vite, ainsi que la base et son dossier de migrations. L'identifiant D1 doit correspondre à celui de `cloudflare.config.ts`. [Guide Cloudflare React/Vite](https://developers.cloudflare.com/workers/framework-guides/web-apps/react/) · [CLI D1](https://developers.cloudflare.com/d1/cli-commands/).

### Pourquoi ces choix

| Choix | Pourquoi il convient au projet | Limite acceptée |
| :--- | :--- | :--- |
| **React + TypeScript** | React découpe l'interface client et gérant en composants réutilisables. TypeScript signale les incohérences de données et de statuts avant le déploiement. | Il faut compiler l'application ; le navigateur reçoit les fichiers générés, pas du TypeScript brut. |
| **Vite** | Fournit le serveur de développement et le build rapide, avec l'intégration Cloudflare utilisée par le projet. | Le Worker de production doit être construit avant le déploiement Wrangler. |
| **Cloudflare Workers Static Assets** | Héberge les fichiers du site et l'API dans le même déploiement et la même origine. Cela évite un serveur permanent et la configuration CORS entre deux hébergeurs. Le sous-domaine `workers.dev` permet de démarrer sans acheter de domaine. | Les requêtes API et D1 restent soumises aux quotas gratuits du compte ; les vérifier avant une ouverture au public. |
| **Cloudflare D1 (SQLite, UE)** | Stocke les plats, commandes et lignes de commande dans un modèle relationnel simple, directement accessible depuis le Worker, sans serveur de base de données à administrer. La juridiction UE est choisie pour la localisation D1. | Le service doit rester dans ses quotas et limites ; la région UE de D1 ne signifie pas que tous les traitements réseau ont lieu dans l'UE. |
| **Photos en BLOB dans D1** | Évite d'ajouter un service de stockage distinct et une configuration supplémentaire pour le petit catalogue. | Limite chaque image à 1,5 Mo et augmente la taille de la base ; passer à un stockage objet si le catalogue ou le volume de photos grandit. |
| **Cloudflare Access + vérification JWT dans le Worker** | Access utilise la connexion Google configurée et filtre l'accès selon l'adresse autorisée ; l'API vérifie à nouveau la signature, l'audience et l'e-mail pour protéger les routes gérant. | Chaque Worker protégé nécessite ses propres secrets. Les connexions gérants doivent être validées sur chaque environnement. |
| **Polling toutes les 5 secondes** | Une simple requête HTTPS suffit pour actualiser les commandes du gérant ; cela évite WebSockets, notifications et infrastructure temps réel supplémentaires. | L'écran peut afficher un changement avec jusqu'à cinq secondes de délai et effectue des requêtes répétées pendant qu'il est ouvert. |
| **Wrangler pour déploiement et migrations** | Réutilise la session Cloudflare déjà utilisée et exécute les migrations D1 sans ajouter d'outil ou de jeton d'authentification. | Les déploiements sont manuels ; un push GitHub ne publie pas automatiquement le site. |

La configuration de démo [`deployment/wrangler.demo.jsonc`](../deployment/wrangler.demo.jsonc) pointe vers une base D1 distincte de l'environnement technique principal. Les deux bases ne contiennent que des données de projet et de test ; aucune donnée de commande réelle ne doit y être saisie.

## 3. Architecture

```mermaid
flowchart LR
    Client["Visiteur"] -->|"HTTPS : menu et fiches"| Worker["Cloudflare Worker<br/>React + API TypeScript"]
    Gerant["Gérant"] --> Access["Cloudflare Access<br/>Google"]
    Access -->|"/admin et /api/admin"| Worker
    Worker --> D1[("Cloudflare D1 · UE<br/>plats, photos, historique éventuel")]
    Cron["Cron quotidien<br/>06 h, heure de La Réunion"] -->|"purge après 30 jours"| D1
```

Les chemins d'administration doivent être protégés par Access. Le Worker vérifie aussi le JWT signé, son émetteur, l'audience et l'adresse e-mail autorisée. Une règle de sécurité à l'edge ne remplace donc pas le contrôle dans l'API.

## 4. Données et échanges

| Table | Données principales |
| :--- | :--- |
| `dishes` | Fiche plat, prix en centimes, allergènes, photo, présence au menu et disponibilité. |
| `orders` | Date de service, service midi/soir, prénom, nom, téléphone et statut interne. |
| `order_items` | Libellé, quantité et prix copiés lors de la commande. |

Le menu et les fiches sont accessibles en lecture seule. La route `POST /api/orders` répond `410` sans lire ni enregistrer les coordonnées envoyées. Les tables de commandes et l'espace gérant sont conservés pour l'historique déjà présent ; sa purge est planifiée après 30 jours. Les photos sont limitées à 1,5 Mo pour rester sous la limite pratique d'une ligne D1 ; elles sont servies publiquement uniquement parce qu'elles illustrent le menu public.

Le jeu d'exemple dans `db/seed.sql` contient des données fictives destinées au développement et à la démonstration. Ne jamais charger des données concernant un vrai commerce ou des clients dans l'environnement principal du projet.

## 5. Sécurité et données personnelles

- Entrées validées côté API, requêtes D1 paramétrées, taille des corps limitée pendant leur lecture et type d'image contrôlé par signature binaire.
- Les opérations d'écriture exigent la même origine ; le Worker protège les routes gérant en vérifiant le JWT Cloudflare Access.
- Aucun téléphone ni contenu de commande n'est écrit dans les journaux applicatifs.
- Le site public ne comporte plus de formulaire client ; l'API refuse la création d'une commande avant de lire son contenu. Les anciennes commandes, s'il en existe, restent soumises à la purge quotidienne après **30 jours**.
- Si la prise de commande est réactivée, ajouter une protection anti-abus et définir le parcours de secours en cas de panne avant l'ouverture du service.
- La juridiction D1 « UE » définit l'emplacement de la base, pas celui de tous les traitements réseau. [Emplacement D1](https://developers.cloudflare.com/d1/configuration/data-location/).
- Cloudflare Access transmet un JWT vérifiable dans l'application ; le Worker vérifie ces claims avec les clés publiques Cloudflare. [Validation du JWT Access](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/).

## 6. Coût et limites gratuites

Le déploiement visé utilise un sous-domaine gratuit `workers.dev`, Cloudflare Workers Free et D1 Free. Les limites documentées comprennent 100 000 requêtes Worker dynamiques par jour et, pour D1 Free, 5 millions de lignes lues et 100 000 lignes écrites par jour, avec 5 Go de stockage total. Les requêtes d'assets statiques ne sont pas facturées comme des invocations Worker. Si le quota dynamique est atteint, des requêtes peuvent échouer jusqu'au quota suivant. [Limites Workers](https://developers.cloudflare.com/workers/platform/limits/) · [Limites D1](https://developers.cloudflare.com/d1/platform/limits/) · [Facturation des assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).

Cette solution n'ajoute pas d'abonnement ni de service de paiement ou de stockage séparé. Le coût reste à 0 € si le compte demeure dans les offres et quotas gratuits. Les limites et conditions pouvant évoluer, l'usage et la facturation du compte devront être vérifiés avant publication et régulièrement ensuite. Un nom de domaine personnalisé est facultatif et payant ; `workers.dev` suffit pour démarrer.

## 7. Configuration restante

- **Production :** valider la connexion Google du gérant et la gestion du menu ; les commandes publiques restent désactivées.
- **Démo :** valider la connexion Google et la gestion du catalogue. Les commandes publiques restent désactivées dans cet environnement aussi.
- Si la prise de commande est réactivée, confirmer la durée de conservation et mettre en place une mesure anti-abus avant son ouverture.

La procédure complète et les commandes sont dans [09-déploiement.md](./09-deploiement.md).
