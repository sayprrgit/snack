# Spécifications fonctionnelles — Ti Payet Food

> [!NOTE]
> Document fonctionnel complet issu du [cadrage](./01-cadrage.md), du [compte rendu de réunion](./02-compte-rendu.md) et de l'analyse des [utilisateurs](./03-utilisateurs.md). Il regroupe le diagramme de cas d'utilisation, les user stories, leurs critères d'acceptation, la story map, le backlog priorisé (MoSCoW) et les règles de gestion.

## Sommaire

- [1. Diagramme de cas d'utilisation](#1-diagramme-de-cas-dutilisation)
- [2. Découpage en User Stories](#2-découpage-en-user-stories)
- [3. Critères d'acceptation](#3-critères-dacceptation)
- [4. Priorisation MoSCoW & Story Mapping](#4-priorisation-moscow--story-mapping)
- [5. Backlog produit](#5-backlog-produit)
- [6. Règles de gestion](#6-règles-de-gestion)

---

## 1. Diagramme de cas d'utilisation

![Diagramme de cas d'utilisation — Ti Payet Food](./assets/diagramme-cas-utilisation.png)

### Acteurs du système

| Acteur | Type | Rôle |
| :--- | :--- | :--- |
| **Client** | Principal | Scanne le QR code, consulte le menu du jour, passe commande et suit son avancement sans créer de compte. |
| **Gérant** | Principal | Gère les fiches repas, met à jour les stocks en temps réel, consulte les commandes et signale lorsqu'elles sont prêtes. |
| **Service de notifications** | Secondaire | Transmet les alertes en temps réel (nouvelle commande au gérant, commande prête au client). |

---

## 2. Découpage en User Stories

Chaque cas d'utilisation du diagramme est décliné en **user stories** :

| ID | Cas d'utilisation | User Story |
| :--- | :--- | :--- |
| **US-01** | Consulter le menu du jour | En tant que **client**, je veux scanner le QR code (ou ouvrir le lien partagé sur Facebook/Instagram) pour accéder directement au menu du jour sans installer d'application ni créer de compte. |
| **US-02** | Consulter le menu du jour | En tant que **client**, je veux voir immédiatement les plats disponibles et ceux épuisés afin de choisir rapidement sans mauvaise surprise. |
| **US-03** | Consulter fiches et allergènes | En tant que **client attentif aux allergènes**, je veux afficher la photo, la description, le prix et la liste des allergènes d'un plat afin de commander en toute sécurité. |
| **US-04** | Passer une commande | En tant que **client**, je veux composer mon panier et valider ma commande sur les créneaux autorisés (`9h - 11h` le midi, `16h - 19h` le soir) afin de réserver mon repas sans appeler le snack. |
| **US-05** | Passer une commande | En tant que **client**, je veux saisir mon nom, mon prénom et mon numéro de téléphone puis obtenir une confirmation claire à l'écran afin d'être certain que ma commande a bien été transmise. |
| **US-06** | Recevoir une notification | En tant que **client**, je veux pouvoir recevoir une alerte lorsque ma commande est prête afin de venir la récupérer au comptoir sans attendre. |
| **US-07** | Suivre l'état de sa commande | En tant que **client**, je veux consulter l'avancement de ma commande (*reçue*, *en préparation*, *prête*) afin de venir récupérer et payer mon repas en espèces au bon moment. |
| **US-08** | Se connecter | En tant que **gérant**, je veux m'authentifier sur l'interface d'administration afin de sécuriser l'accès à la gestion des plats et des commandes. |
| **US-09** | Gérer les fiches repas | En tant que **gérant**, je veux créer, modifier ou supprimer une fiche repas (nom, photo, description, prix, allergènes) afin de maintenir ma carte à jour (3 à 4 caris par jour). |
| **US-10** | Gérer la disponibilité (stock) | En tant que **gérant**, je veux marquer un plat comme indisponible en un clic depuis mon téléphone afin qu'aucun client ne commande un plat épuisé. |
| **US-11** | Consulter les commandes | En tant que **gérant**, je veux recevoir les nouvelles commandes en temps réel avec une notification sonore/visuelle afin de ne manquer aucune commande pendant la préparation en cuisine. |
| **US-12** | Signaler « commande prête » | En tant que **gérant**, je veux signaler en un clic qu'une commande est prête afin de prévenir automatiquement le client sans répondre au téléphone. |

---

## 3. Critères d'acceptation

> [!TIP]
> Format **Given / When / Then** (*Étant donné / Quand / Alors*) : une situation initiale, une action, un résultat vérifiable. Ces critères servent de base au cahier de recette et aux tests.

### Parcours Client

**US-01 — Accès au menu via QR code**
```gherkin
Étant donné un client qui scanne le QR code du snack avec son smartphone
Quand la page web s'ouvre dans son navigateur
Alors le menu du jour s'affiche en moins de 3 secondes sans demande de connexion ni téléchargement
```

**US-02 — Visibilité de la disponibilité des plats**
```gherkin
Étant donné un cari marqué comme épuisé par le gérant
Quand le client consulte le menu du jour
Alors le plat apparaît clairement comme « Indisponible » et son bouton d'ajout au panier est désactivé
```

**US-03 — Consultation des fiches repas et allergènes**
```gherkin
Étant donné un client sur la page du menu du jour
Quand il sélectionne un plat (ou ouvre sa fiche)
Alors la photo, la description, le prix en euros et la liste des allergènes s'affichent lisiblement
```

**US-04 — Composition du panier et validation de commande**
```gherkin
Étant donné un client ayant ajouté au moins un plat disponible à son panier dans un créneau autorisé (9h - 11h pour le midi, 16h - 19h pour le soir)
Quand il valide son panier
Alors la commande est enregistrée et transmise en temps réel sur la page « Commandes du jour » du gérant
```

**US-05 — Identification client (nom, prénom, téléphone) et confirmation**
```gherkin
Étant donné un client qui s'apprête à valider sa commande
Quand il saisit son nom, son prénom et son numéro de téléphone puis clique sur « Valider la commande »
Alors un récapitulatif s'affiche avec un numéro de commande, le montant à régler en espèces au retrait et une mention d'information RGPD
```

**US-06 — Notification lorsque la commande est prête**
```gherkin
Étant donné un client ayant validé sa commande et activé les notifications
Quand le gérant signale la commande comme « Prête »
Alors une notification est envoyée au client pour l'informer qu'il peut venir la retirer
```

**US-07 — Suivi de l'état de la commande**
```gherkin
Étant donné un client dont la commande vient d'être passée
Quand le gérant modifie le statut de la commande vers « Prête »
Alors le statut affiché sur la page de suivi du client passe à « Prête » sans rechargement manuel
```

### Parcours Gérant

**US-08 — Authentification administrateur**
```gherkin
Étant donné un utilisateur accédant à l'interface d'administration
Quand il saisit des identifiants invalides
Alors l'accès aux fiches repas, au stock et aux commandes reste bloqué et un message d'erreur s'affiche
```

**US-09 — Gestion des fiches repas**
```gherkin
Étant donné le gérant connecté à son interface d'administration
Quand il crée ou modifie une fiche repas avec nom, prix, description, photo et allergènes puis enregistre
Alors la modification est immédiatement visible sur le menu public consulté par les clients
```

**US-10 — Bascule rapide de disponibilité (stock)**
```gherkin
Étant donné le gérant connecté depuis son téléphone pendant le service
Quand il désactive la disponibilité d'un cari
Alors le plat devient instantanément indisponible côté client en moins de 5 secondes
```

**US-11 — Réception en temps réel des commandes**
```gherkin
Étant donné le gérant sur sa page « Commandes du jour » ouverte sur son téléphone
Quand un client valide une nouvelle commande
Alors la commande apparaît immédiatement en haut de la liste avec les plats, le nom, le prénom, le téléphone et un signal sonore
```

**US-12 — Signalement « commande prête »**
```gherkin
Étant donné une commande au statut « En préparation » dans l'interface gérant
Quand le gérant clique sur « Commande prête »
Alors le statut est mis à jour et le service de notifications avertit le client
```

---

## 4. Priorisation MoSCoW & Story Mapping

### Légende MoSCoW

| Priorité | Signification |
| :--- | :--- |
| **Must** | Indispensable : sans cela, pas de MVP fonctionnel. |
| **Should** | Important, mais le MVP tient sans. |
| **Could** | Bonus, si le temps et l'hébergement le permettent. |
| **Won't** | Écarté pour cette version (documenté volontairement). |

### Story Map

*Les activités utilisateur sont organisées en colonnes ; la ligne de coupe sépare le périmètre du **MVP** des évolutions ultérieures.*

| Périmètre | 1. Découvrir le menu | 2. Commander | 3. Suivre & Récupérer | 4. Administrer *(Gérant)* |
| :--- | :--- | :--- | :--- | :--- |
| **MVP (Must)** | **US-01** Menu via QR code & lien réseaux sociaux<br>**US-02** Statut disponible / épuisé<br>**US-03** Fiche plat (nom, photo, description, prix, allergènes) | **US-04** Panier & créneaux (`9h-11h` / `16h-19h`)<br>**US-05** Nom, prénom, téléphone & confirmation | **US-07** Suivi du statut en ligne | **US-08** Connexion admin<br>**US-09** CRUD fiches repas<br>**US-10** Stock en 1 clic<br>**US-11** Page « Commandes du jour » + son<br>**US-12** Bouton « commande prête » |
| *— Coupe MVP —* | *—————————————————* | *—————————————————* | *—————————————————* | *—————————————————* |
| **Version 2 (Should)** | — | Mention RGPD & purge auto `30` jours | **US-06** Notification push / alerte client (dont mode iPhone écran d'accueil) | Marquer « non retirée » |
| **Bonus (Could)** | Mise en avant du 4e cari poisson du vendredi | Blocage d'un numéro en cas de non-retraits répétés | Historique de la commande du jour | Statistiques des ventes / plats populaires |
| **Écarté (Won't)** | Compte client obligatoire | Paiement en ligne (CB / Stripe) | Suivi de livraison à domicile | Gestion multi-établissements |

---

## 5. Backlog produit

| Ordre | ID | Élément | Priorité | État |
| :---: | :--- | :--- | :--- | :--- |
| **1** | US-01 | Afficher le menu du jour via QR code et lien Facebook/Instagram (sans compte) | **Must** | Prêt |
| **2** | US-03 | Afficher les fiches repas complètes (nom, photo, description, prix, allergènes) | **Must** | Prêt |
| **3** | US-02 / US-10 | Gérer la disponibilité (stock) en temps réel en 1 clic | **Must** | Prêt |
| **4** | US-04 / US-05 | Composer le panier, saisir nom/prénom/téléphone et valider | **Must** | Prêt |
| **5** | US-08 | Authentifier le gérant sur l'interface d'administration | **Must** | Prêt |
| **6** | US-09 | Créer, modifier et supprimer les fiches repas (3 caris + cari poisson vendredi) | **Must** | Prêt |
| **7** | US-11 | Afficher la page « Commandes du jour » en temps réel avec alerte sonore | **Must** | Prêt |
| **8** | US-07 / US-12 | Signaler « commande prête » et mettre à jour le suivi client | **Must** | Prêt |
| **9** | — | Restreindre automatiquement les commandes aux créneaux `9h - 11h` et `16h - 19h` | **Should** | À détailler |
| **10** | — | Permettre au gérant de marquer une commande « non retirée » | **Should** | À détailler |
| **11** | — | Supprimer automatiquement les commandes de plus de `30` jours (RGPD) | **Should** | À détailler |
| **12** | — | Bloquer un numéro en cas de commandes non retirées répétées | **Could** | Idée |
| **13** | — | Ajouter un tableau de statistiques des plats les plus commandés | **Could** | Idée |
| **14** | — | Intégrer le paiement en ligne par carte bancaire | **Won't** | Écarté |
| **15** | — | Gérer la livraison à domicile | **Won't** | Écarté |

---

## 6. Règles de gestion

| Code | Règle de gestion | Détail |
| :--- | :--- | :--- |
| **RG-01** | **Créneaux de commande** | Les commandes sont ouvertes de `9h` à `11h` pour le service du midi (`12h - 14h`) et de `16h` à `19h` pour le service du soir (`16h - 21h`). |
| **RG-02** | **Offre du jour** | Le snack propose `3` caris en semaine et `4` le vendredi avec un **cari poisson** (les plats évoluent peu). |
| **RG-03** | **Contenu obligatoire d'une fiche plat** | Chaque plat publié comporte un nom, un prix, une photo, une courte description et la liste explicite des allergènes. |
| **RG-04** | **Blocage sur rupture de stock** | Tout plat marqué indisponible par le gérant ne peut plus être ajouté au panier ni validé en commande. |
| **RG-05** | **Paiement sur place uniquement** | Aucun encaissement n'est effectué dans l'application : le règlement se fait exclusivement en espèces au retrait du plat. |
| **RG-06** | **Données client & RGPD** | Aucun compte utilisateur n'est créé. Nom, prénom et téléphone sont requis pour la commande, avec mention d'information sur le formulaire et purge des commandes au-delà de `30` jours. |
| **RG-07** | **Sécurité d'administration** | Les actions de création/modification de plats, gestion de stock et changement de statut de commande sont strictement réservées à M. Payet (gérant authentifié). |
| **RG-08** | **Contrainte de coût et d'accès** | Budget de `400 €` en une fois, hébergement sans frais récurrents si possible, accès sans téléchargement via QR code et lien réseaux sociaux. |
| **RG-09** | **Gestion des non-retraits / anti-abus** | Le gérant peut marquer une commande « non retirée » ; une limitation anti-abus (et blocage ultérieur de numéro récidiviste) encadre les commandes. |
