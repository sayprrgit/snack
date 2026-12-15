# Spécifications techniques — Snack Ti Payet

> [!NOTE]
> Ce document décrit une **architecture cible proposée** pour le MVP, pas une application déjà déployée. Le dépôt contient actuellement les documents de conception, sans code source ni configuration d'hébergement. Cloudflare est envisagé dans le cadrage et reste à confirmer avant le développement.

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

La cible est une application web mobile accessible depuis un QR code ou un lien partagé. Le client commande sans compte, renseigne uniquement son nom, son prénom et son téléphone, puis paie en espèces au retrait. Le gérant consulte et met à jour les commandes depuis la page « Commandes du jour ».

Le suivi se fait dans les pages web par rafraîchissement périodique. Le périmètre ne prévoit ni notifications, ni WhatsApp, ni paiement en ligne.

## 2. Serveur et technologies proposées

| Élément | Technologie cible | Rôle |
| :--- | :--- | :--- |
| Hébergement web | **Cloudflare Pages** | Publie le site statique sur un sous-domaine gratuit sur pages.dev. Aucun serveur virtuel n'est à maintenir. |
| Langage | **TypeScript** | Utilisé pour l'interface et les fonctions serveur. |
| Framework front-end | **React + Vite** | Interface mobile client et gérant ; Vite prépare les fichiers statiques. |
| API / serveur | **Cloudflare Pages Functions** sur le runtime **Cloudflare Workers** | API REST JSON en TypeScript. Le runtime s'exécute à la demande ; il n'y a pas de serveur toujours allumé. Le Workers Fetch API suffit pour les routes du MVP, sans framework backend supplémentaire. |
| Base de données | **Cloudflare D1 (SQLite)** | Plats, menus du jour, commandes et lignes de commande. Créer la base avec la juridiction UE avant d'y enregistrer des données. |
| Photos des plats | **Cloudflare R2 Standard** | Stockage des images gérées par le gérant ; le Worker contrôle les ajouts et fournit les images. Les limites gratuites et le risque de frais au-delà sont détaillés à la section 6. |
| Accès gérant | **Cloudflare Access**, code de connexion à usage unique par e-mail | Protège les chemins d'administration, avec une règle qui autorise seulement l'adresse du gérant. L'API vérifie aussi l'accès côté serveur. |
| Mise à jour « temps réel » | **Polling HTTPS** | Page gérant interrogée toutes les 5 secondes et suivi client toutes les 10 secondes. Ces intervalles sont une cible à mesurer et ajuster. Aucun push ni alerte sonore. |
| Purge des commandes | **Worker planifié (Cron Trigger)** | Supprime les commandes dépassant la durée de conservation retenue, si la purge à 30 jours est validée par le client. |
| Déploiement | **GitHub + Cloudflare Pages / Wrangler** | Déploiement depuis le dépôt à configurer ; les secrets restent dans les paramètres Cloudflare, jamais dans Git. |

Les fonctions Pages sont exécutées comme des Workers. Les appels à l'API consomment donc le quota Workers, contrairement aux requêtes de fichiers statiques.

## 3. Schéma d'architecture

```mermaid
flowchart LR
    Client["Client mobile<br/>QR code ou lien social"]
    Gerant["Gérant<br/>navigateur mobile"]
    Access["Cloudflare Access<br/>chemins d'administration"]
    Pages["Cloudflare Pages<br/>React + Vite + TypeScript"]
    API["Pages Functions<br/>API REST TypeScript<br/>runtime Workers"]
    D1[("Cloudflare D1<br/>SQLite · juridiction UE")]
    R2[("Cloudflare R2<br/>photos des plats")]
    Purge["Worker planifié<br/>purge des commandes<br/>durée à valider"]

    Client -->|"HTTPS public"| Pages
    Gerant -->|"HTTPS · connexion gérant"| Access
    Access -->|"route /admin"| Pages
    Access -->|"route /api/admin"| API
    Pages -->|"HTTPS JSON · polling 5 s / 10 s"| API
    API -->|"requêtes SQL"| D1
    API -->|"lecture et dépôt contrôlés"| R2
    Purge -->|"suppression périodique"| D1
```

Cloudflare Access doit protéger la page d'administration **et** les routes API d'administration. Les routes publiques du menu, de commande et de suivi restent accessibles sans compte client. Les règles métier sont revalidées dans l'API.

## 4. Données et échanges

### Modèle de données cible

| Table | Données principales |
| :--- | :--- |
| **plats** | Nom, description, prix en centimes d'euro, allergènes, clé de photo. |
| **menus_journaliers** | Date, service (midi ou soir) et état d'ouverture. |
| **menu_plats** | Association menu/plat et disponibilité du plat pour ce service. |
| **commandes** | Code de suivi aléatoire, nom, prénom, téléphone, service, statut, date de création. |
| **lignes_commande** | Plat, quantité, prix et libellé copiés au moment de la commande pour conserver le récapitulatif. |

Aucun compte client ni table de profil client n'est prévu. Le montant est stocké en centimes pour éviter les erreurs d'arrondi. Le suivi client utilise un code aléatoire non séquentiel ; l'identifiant interne d'une commande ne sert pas de code public.

### Échanges principaux

| Échange | Accès | Règles à appliquer côté serveur |
| :--- | :--- | :--- |
| Lire le menu du jour | Public | Ne retourner que les informations nécessaires et l'état de disponibilité. |
| Créer une commande | Public | Valider nom, prénom, téléphone, panier, prix, stock et créneau horaire ; enregistrer sans moyen de paiement. |
| Lire le suivi d'une commande | Public avec code de suivi | Ne retourner que le statut de la commande correspondante. |
| Lire et modifier les commandes | Gérant authentifié | Protéger toutes les routes admin et limiter les données affichées au besoin du service. |
| Gérer les plats et photos | Gérant authentifié | Vérifier les champs, le type et la taille des images avant stockage. |

Les créneaux sont contrôlés par l'API dans le fuseau **Indian/Reunion**. Les statuts du MVP sont « reçue », « en préparation », « prête » et « retirée ».

## 5. Sécurité et données personnelles

- Le navigateur client ne crée pas de compte. Les seules données personnelles demandées pour commander sont le nom, le prénom et le téléphone.
- L'API vérifie chaque entrée et chaque règle de disponibilité ; masquer un bouton dans l'interface ne remplace pas cette vérification.
- Cloudflare Access limite l'accès aux chemins admin à l'adresse e-mail autorisée. La même protection doit s'appliquer aux appels API admin.
- Les secrets et jetons de déploiement sont enregistrés dans Cloudflare, jamais dans le dépôt.
- Les journaux applicatifs ne doivent pas contenir le téléphone ou le contenu complet des commandes.
- La création D1 doit préciser la juridiction **UE** dès le départ. Ce réglage porte sur l'emplacement de la base ; il ne signifie pas que tout traitement réseau est limité à l'UE.
- La conservation envisagée est de 30 jours, mais cette durée reste à confirmer dans le compte rendu client. Si elle est retenue, automatiser la purge et afficher une information de confidentialité lors de la commande.

## 6. Hébergement et coût

Cloudflare Pages sert les fichiers statiques sans facturer leurs requêtes ; les Pages Functions utilisent le quota Workers. Au 15 décembre 2026, le plan Workers Free documente 100 000 requêtes par jour et 10 ms de CPU par invocation. D1 Free inclut 5 millions de lignes lues par jour, 100 000 lignes écrites par jour et 5 Go de stockage total. Les limites peuvent interrompre les requêtes quand elles sont atteintes. [Tarifs Pages Functions](https://developers.cloudflare.com/pages/functions/pricing/), [limites Workers](https://developers.cloudflare.com/workers/platform/limits/) et [tarifs D1](https://developers.cloudflare.com/d1/platform/pricing/).

R2 Standard inclut actuellement 10 Go-mois de stockage, 1 million d'opérations de classe A et 10 millions d'opérations de classe B par mois. Au-delà des quotas gratuits, un compte avec facturation activée peut entraîner des frais. Surveiller l'usage des photos et vérifier la configuration de facturation avant mise en production. [Tarifs R2](https://developers.cloudflare.com/r2/pricing/).

La cible évite un serveur VPS et un abonnement mensuel fixe tant que les services restent dans leurs quotas gratuits. Cela ne garantit pas un coût nul en cas de dépassement. Aucun passage à une offre payante ni achat de domaine ne doit être fait sans validation du client ; le sous-domaine pages.dev suffit pour le MVP.

## 7. Points à valider

- Confirmer Cloudflare et les technologies proposées avant le développement.
- Vérifier l'accès gérant par Cloudflare Access sur l'URL de déploiement retenue.
- Confirmer la purge à 30 jours et le texte d'information RGPD avec le client.
- Confirmer le besoin d'ajout de photos depuis l'administration et surveiller les quotas R2.
- Mesurer le volume de polling en service pour rester dans les quotas gratuits.
- Confirmer la nécessité et le budget d'un nom de domaine personnalisé.

### Références techniques

- [Emplacement et juridiction des bases D1](https://developers.cloudflare.com/d1/configuration/data-location/)
- [Chemins protégés par Cloudflare Access](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/app-paths/)
- [Connexion Cloudflare Access par code e-mail](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/)
- [Workers Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/)

