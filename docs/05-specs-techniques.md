# Spécifications techniques — Snack Ti Payet

> [!NOTE]
> Ce document décrit l'**architecture cible proposée** pour le MVP, pas une application déjà déployée. Le dépôt contient les maquettes HTML autonomes et les documents de conception ; aucune application de production ni configuration d'hébergement n'est en place. Aucun déploiement n'est demandé à ce stade.

## Sommaire

- [1. Objectif et contraintes](#1-objectif-et-contraintes)
- [2. Serveur et technologies proposées](#2-serveur-et-technologies-proposées)
- [3. Schéma d'architecture](#3-schéma-darchitecture)
- [4. Données et échanges](#4-données-et-échanges)
- [5. Sécurité et données personnelles](#5-sécurité-et-données-personnelles)
- [6. Hébergement et coût](#6-hébergement-et-coût)
- [7. Points à valider](#7-points-à-valider)

---

## 1. Objectif et contraintes

La cible est une application web mobile accessible depuis un QR code ou un lien partagé. Le client commande sans compte, renseigne uniquement son nom, son prénom et son téléphone, reçoit une confirmation simple, puis paie en espèces au retrait. Le gérant consulte les commandes et met à jour leur statut interne depuis la page « Commandes du jour ».

Aucune page, référence ou API de suivi client n'est prévue. Le périmètre ne prévoit ni notifications, ni WhatsApp, ni paiement en ligne.

## 2. Serveur et technologies proposées

| Élément | Technologie cible | Rôle |
| :--- | :--- | :--- |
| Hébergement web | **Cloudflare Workers Static Assets** | Sert le site React/Vite et exécute l'API dans le même Worker, sans serveur toujours allumé. |
| Langage | **TypeScript** | Types partagés et vérification statique pour l'interface et l'API. |
| Interface | **React + Vite** | Composants communs pour le menu client et l'administration ; Vite fournit le serveur local et construit les fichiers statiques. |
| API / serveur | **Cloudflare Workers** | API REST JSON légère avec l'API Fetch native ; pas de serveur ni de framework backend supplémentaire. |
| Base de données | **Cloudflare D1 (SQLite)** | Plats, menus du jour, commandes et lignes de commande. Choisir la juridiction UE à la création. |
| Photos des plats | **Cloudflare R2 Standard** | Stocke les photos ajoutées depuis l'administration. Réduire les images et surveiller l'usage ; les dépassements gratuits peuvent être facturés. |
| Accès gérant | **Cloudflare Access**, code à usage unique par e-mail | Réserve `/admin/*` et `/api/admin/*` à l'adresse autorisée du gérant. Le Worker refuse également les opérations d'administration non authentifiées. |
| Mise à jour des commandes | **Polling HTTPS côté gérant uniquement** | La page « Commandes du jour » relit les commandes à intervalle régulier (cible initiale : 5 secondes). Aucun polling ni accès de statut côté client. |
| Purge des commandes | **Worker planifié (Cron Trigger), si retenu** | Applique la durée de conservation qui sera validée avec le client ; la durée de 30 jours reste à confirmer. |
| Versionnement / déploiement | **GitHub + Wrangler** | GitHub versionne le code ; le déploiement Cloudflare sera configuré plus tard. Secrets hors du dépôt. |

**Pourquoi ce choix :** React rend les écrans client et gérant réutilisables ; Vite garde le développement et la génération du site simples ; TypeScript réduit les erreurs de forme entre formulaires, commandes et API. Workers sert les fichiers statiques et les routes serveur sans machine à maintenir. D1 correspond aux relations entre plats, menus et commandes, tandis que R2 couvre les photos gérées par le gérant. Cette architecture réduit les coûts fixes, mais les quotas gratuits ne garantissent pas un coût nul en cas de dépassement.

## 3. Schéma d'architecture

```mermaid
flowchart LR
    Client["Client mobile<br/>QR code ou lien social"]
    Gerant["Gérant<br/>navigateur mobile"]
    Access["Cloudflare Access<br/>chemins d'administration"]
    Worker["Cloudflare Workers<br/>React + Vite + TypeScript<br/>assets statiques + API REST"]
    D1[("Cloudflare D1<br/>SQLite · juridiction UE")]
    R2[("Cloudflare R2<br/>photos des plats")]
    Purge["Worker planifié<br/>purge des commandes<br/>durée à valider"]

    Client -->|"HTTPS · menu et création de commande"| Worker
    Gerant -->|"HTTPS · connexion gérant"| Access
    Access -->|"/admin/* et /api/admin/*"| Worker
    Worker -->|"requêtes SQL"| D1
    Worker -->|"lecture et dépôt contrôlés"| R2
    Purge -.->|"suppression périodique si validée"| D1
```

Cloudflare Access doit protéger la page d'administration **et** les routes API d'administration. Les routes publiques servent le menu et la création de commande ; il n'existe pas de route publique de lecture d'une commande. Les règles métier sont revalidées dans l'API.

## 4. Données et échanges

### Modèle de données cible

| Table | Données principales |
| :--- | :--- |
| **plats** | Nom, description, prix en centimes d'euro, allergènes, clé de photo. |
| **menus_journaliers** | Date, service (midi ou soir) et état d'ouverture. |
| **menu_plats** | Association menu/plat et disponibilité du plat pour ce service. |
| **commandes** | Identifiant interne, nom, prénom, téléphone, service, statut interne, date de création. |
| **lignes_commande** | Plat, quantité, prix et libellé copiés au moment de la commande pour conserver le récapitulatif. |

Aucun compte client ni table de profil client n'est prévu. Le montant est stocké en centimes pour éviter les erreurs d'arrondi. L'identifiant de commande est réservé à l'administration et n'est jamais présenté comme code de suivi au client.

### Échanges principaux

| Échange | Accès | Règles à appliquer côté serveur |
| :--- | :--- | :--- |
| Lire le menu du jour | Public | Ne retourner que les informations nécessaires et l'état de disponibilité. |
| Créer une commande | Public | Valider nom, prénom, téléphone, panier, prix, stock et créneau horaire ; enregistrer sans moyen de paiement. |
| Lire et modifier les commandes | Gérant authentifié | Protéger toutes les routes admin et limiter les données affichées au besoin du service. Le statut reste interne. |
| Gérer les plats et photos | Gérant authentifié | Vérifier les champs, le type et la taille des images avant stockage. |

Les créneaux sont contrôlés par l'API dans le fuseau **Indian/Reunion**. Les statuts internes sont « reçue », « en préparation », « prête » et « retirée ».

## 5. Sécurité et données personnelles

- Le navigateur client ne crée pas de compte. Les seules données personnelles demandées pour commander sont le nom, le prénom et le téléphone.
- L'API vérifie chaque entrée et chaque règle de disponibilité ; masquer un bouton dans l'interface ne remplace pas cette vérification.
- Cloudflare Access limite l'accès aux chemins admin à l'adresse e-mail autorisée. La même protection doit s'appliquer aux appels API admin ; aucun endpoint public ne doit révéler le statut ou les données d'une commande.
- Les secrets et jetons de déploiement sont enregistrés dans Cloudflare, jamais dans le dépôt.
- Les journaux applicatifs ne doivent pas contenir le téléphone ou le contenu complet des commandes.
- La création D1 doit préciser la juridiction **UE** dès le départ. Ce réglage porte sur l'emplacement de la base ; il ne signifie pas que tout traitement réseau est limité à l'UE.
- La conservation envisagée est de 30 jours, mais cette durée reste à confirmer dans le compte rendu client. Si elle est retenue, automatiser la purge et afficher une information de confidentialité lors de la commande.

## 6. Hébergement et coût

Les requêtes de fichiers statiques Workers sont gratuites et illimitées selon la documentation consultée le 16 décembre 2026. Le plan Workers Free documente 100 000 requêtes dynamiques par jour et 10 ms de CPU par invocation. D1 Free inclut 5 millions de lignes lues par jour, 100 000 lignes écrites par jour et 5 Go de stockage total. Les limites peuvent interrompre les requêtes quand elles sont atteintes. [Tarification et limites des assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [limites Workers](https://developers.cloudflare.com/workers/platform/limits/) et [tarifs D1](https://developers.cloudflare.com/d1/platform/pricing/).

R2 Standard inclut actuellement 10 Go-mois de stockage, 1 million d'opérations de classe A et 10 millions d'opérations de classe B par mois. Au-delà des quotas gratuits, un compte avec facturation activée peut entraîner des frais. Surveiller l'usage des photos et vérifier la configuration de facturation avant mise en production. [Tarifs R2](https://developers.cloudflare.com/r2/pricing/).

La cible évite un serveur VPS et un abonnement mensuel fixe tant que les services restent dans leurs quotas gratuits. Cela ne garantit pas un coût nul en cas de dépassement. Aucun passage à une offre payante ni achat de domaine ne doit être fait sans validation du client ; le sous-domaine workers.dev suffit pour le MVP.

## 7. Points à valider

- Confirmer Cloudflare et les technologies proposées avant le développement.
- Vérifier l'accès gérant par Cloudflare Access sur l'URL de déploiement retenue.
- Confirmer la purge à 30 jours et le texte d'information RGPD avec le client.
- Confirmer le besoin d'ajout de photos depuis l'administration et surveiller les quotas R2.
- Mesurer le volume du polling de la page gérant pour rester dans les quotas gratuits.
- Confirmer la nécessité et le budget d'un nom de domaine personnalisé.

### Références techniques

- [Emplacement et juridiction des bases D1](https://developers.cloudflare.com/d1/configuration/data-location/)
- [Chemins protégés par Cloudflare Access](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/app-paths/)
- [Connexion Cloudflare Access par code e-mail](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/)
- [Workers Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/)

