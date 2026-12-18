# Snack Ti Payet — Application de commande par QR code

> [!NOTE]
> Application web de prise de commande sans téléchargement ni abonnement, conçue pour le snack traiteur **Snack Ti Payet (Ti Payet Food)** à La Réunion dans le cadre d'un projet **CDA**.

## Sommaire

- [1. Contexte et objectif](#1-contexte-et-objectif)
- [2. Périmètre fonctionnel (MVP)](#2-périmètre-fonctionnel-mvp)
- [3. Contraintes du projet](#3-contraintes-du-projet)
- [4. Documentation](#4-documentation)
- [5. Maquettes](#5-maquettes)
- [6. Démarrage local](#6-démarrage-local)

---

## 1. Contexte et objectif

Le snack assure environ **200 repas par jour** (`12h - 14h` le midi et `16h - 21h` le soir), avec un gérant (**M. Payet**) qui cuisine seul dès `6h`. Les appels incessants pendant la préparation et le service génèrent des interruptions et des erreurs de prise de commande.

**Solution :** permettre aux clients de consulter le menu du jour et de commander directement depuis leur navigateur via un **QR code** sur place ou un **lien partagé sur Facebook et Instagram**, tandis que le gérant reçoit et gère les commandes en temps réel sur son téléphone.

---

## 2. Périmètre fonctionnel (MVP)

### Côté Client *(sans compte, sans application à installer)*

- Accès instantané au menu du jour (`3` caris en semaine, `4` le vendredi avec le cari poisson).
- Consultation des fiches repas complètes : **nom, photo, description, prix et allergènes**.
- Visibilité en direct des plats disponibles et épuisés.
- Composition du panier et validation sur les créneaux dédiés (`9h - 11h` le midi, `16h - 19h` le soir) avec **nom, prénom et téléphone**.
- Confirmation à l'écran et indication du créneau de retrait ; aucun suivi de commande côté client.

### Côté Gérant *(interface d'administration mobile)*

- Authentification sécurisée.
- Création, modification et suppression des fiches repas.
- Mise à jour du stock en un clic *(marquer un plat indisponible immédiatement)*.
- Page **« Commandes du jour »** pour suivre les commandes et bouton **« commande prête »** *(sans notifications, son ou WhatsApp)*.

---

## 3. Contraintes du projet

| Axe | Contrainte |
| :--- | :--- |
| **Paiement** | Espèces uniquement au retrait *(pas de paiement en ligne)* |
| **Coût & hébergement** | Solution sans abonnement *(hébergement gratuit privilégié)* |
| **Données personnelles (RGPD)** | Pas de compte client ; nom, prénom et téléphone uniquement *(purge à `30` jours envisagée)* |
| **Accessibilité** | 100 % web mobile via QR code et lien réseaux sociaux |

---

## 4. Documentation

L'ensemble des documents d'analyse et de conception est disponible dans le dossier [`docs/`](./docs/) :

| Document | Contenu |
| :--- | :--- |
| [01-cadrage.md](./docs/01-cadrage.md) | Analyse **QQOQCCP**, matrice **SWOT** et points de vigilance |
| [02-compte-rendu.md](./docs/02-compte-rendu.md) | Compte rendu de la réunion client du 14 décembre 2026, décisions et plan d'actions |
| [03-utilisateurs.md](./docs/03-utilisateurs.md) | Rôles, personas, carte d'empathie, parcours client et benchmark (La Réunion) |
| [04-specs-fonctionnelles.md](./docs/04-specs-fonctionnelles.md) | Diagramme de cas d'utilisation, user stories, critères d'acceptation, story map, backlog MoSCoW et règles de gestion |
| [05-specs-techniques.md](./docs/05-specs-techniques.md) | Technologies retenues et raisons des choix, hébergement, données, sécurité et architecture |
| [06-maquette.md](./docs/06-maquette.md) | Parcours et écrans du MVP, lien vers l'espace Figma de l'équipe et schéma de navigation |
| [07-cahier-de-recette.md](./docs/07-cahier-de-recette.md) | Cas de recette complet et [tableau Excel de suivi](./outputs/51527c84-73a4-4fa9-b712-5c4ce9b3b367/cahier-de-recette-ti-payet.xlsx) |
| [08-charte-graphique.md](./docs/08-charte-graphique.md) | Palette crème, terracotta et turquoise, Nunito et composants du nouveau design |
| [09-deploiement.md](./docs/09-deploiement.md) | Préparation locale, configuration Cloudflare Access/D1 et déploiement manuel |
| [AGENTS.md](./AGENTS.md) | Règles du dépôt et convention de commits |

## 5. Maquettes

- [Maquette finale interactive](./prototype/index.html) — aperçu téléphone ou bureau 16:9, parcours client et gérant, style Créole.
- [Wireframe interactif](./prototype/wireframe.html) — structure fonctionnelle en niveaux de gris.
- [Captures du nouveau design](./docs/assets/design-final/) — 11 écrans graphiques et 11 wireframes exportés de Figma.

Les deux prototypes sont autonomes : ouvrir leur fichier HTML dans un navigateur. Les données sont fictives et restent dans la page ; aucune commande n'est transmise. L'application React/TypeScript s'appuie sur Cloudflare Workers et D1. Les sites publics affichent le menu et les fiches repas ; panier, commande et collecte de coordonnées client sont désactivés. L'API répond `410` à toute tentative de création de commande.

**Environnement technique principal :** [Ti Payet Food](https://snack-ti-payet.snack-ti-payet.workers.dev). Le contrôle HTTP confirme une redirection Cloudflare Access depuis `/admin` et les API gérant sans session. Le parcours du gérant connecté et la recette complète restent à valider. Les commandes en ligne sont désactivées dans cet environnement.

**Environnement isolé :** [Ti Payet Food — Démo](https://snack-ti-payet-demo.snack-ti-payet.workers.dev). Il affiche trois plats fictifs et utilise une base D1 distincte. Le gérant confirme pouvoir se connecter avec Google ; l’accès au catalogue après connexion reste à valider. Les commandes en ligne sont désactivées dans les deux environnements.

| QR code de démo — plats fictifs | QR code de l’environnement principal — projet scolaire |
| :---: | :---: |
| [![QR code Ti Payet Food — Démo](./docs/assets/qr-ti-payet-demo.png)](https://snack-ti-payet-demo.snack-ti-payet.workers.dev) | [![QR code Ti Payet Food — environnement principal](./docs/assets/qr-ti-payet-production.png)](https://snack-ti-payet.snack-ti-payet.workers.dev) |
| [PNG à imprimer](./docs/assets/qr-ti-payet-demo.png) · [SVG vectoriel](./docs/assets/qr-ti-payet-demo.svg) | [PNG à imprimer](./docs/assets/qr-ti-payet-production.png) · [SVG vectoriel](./docs/assets/qr-ti-payet-production.svg) |

Ces codes ouvrent des environnements de démonstration ; ne pas les présenter comme ceux d’un commerce réel.

## 6. Démarrage local

```powershell
npm install
npm run db:local
npm run db:seed:local
npm run dev
```

Le seed contient des plats fictifs réservés à l'aperçu local. Pour configurer la base distante, l'authentification du gérant et le déploiement, suivre le [guide de déploiement](./docs/09-deploiement.md).

### Test rapide du site

Le script `npm run test:site` vérifie la page principale, le code JavaScript, les données du menu, le refus de création de commande (`410`) et la protection de la page admin. La requête de commande utilise des valeurs fictives et doit être rejetée sans écriture. Pour tester un serveur local déjà lancé, utiliser `npm run test:site -- --base-url http://127.0.0.1:8787`. Les contrôles Cloudflare Access sont ignorés sur une URL locale, car Vite ne valide pas cette authentification.
