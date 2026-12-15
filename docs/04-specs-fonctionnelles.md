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
| **US-01** | Consulter le menu du jour | En tant que **client**, je veux scanner le QR code pour ouvrir directement le menu du jour sur une page web afin de commander sans installer d'application ni créer de compte. |
| **US-02** | Consulter le menu du jour | En tant que **client**, je veux voir immédiatement les plats disponibles et ceux épuisés afin de choisir rapidement sans mauvaise surprise. |
| **US-03** | Consulter fiches et allergènes | En tant que **client attentif aux allergènes**, je veux afficher la photo, la description, le prix et la liste des allergènes d'un plat afin de commander en toute sécurité. |
| **US-04** | Passer une commande | En tant que **client**, je veux composer mon panier et valider ma commande afin de réserver mon repas sans appeler le snack. |
| **US-05** | Passer une commande | En tant que **client**, je veux saisir mon prénom et obtenir une confirmation claire à l'écran afin d'être certain que ma commande a bien été transmise. |
| **US-06** | Renseigner son téléphone | En tant que **client**, je veux pouvoir laisser mon numéro de téléphone de manière facultative afin d'être prévenu ou joint plus facilement si besoin. |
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
Étant donné un client ayant ajouté au moins un plat disponible à son panier dans le créneau autorisé (9h - 11h pour une réservation)
Quand il valide son panier
Alors la commande est enregistrée et transmise en temps réel au tableau de bord du gérant
```

**US-05 — Identification minimale et confirmation**
```gherkin
Étant donné un client qui s'apprête à valider sa commande
Quand il saisit son prénom et clique sur « Valider la commande »
Alors un récapitulatif s'affiche avec un numéro de commande, le montant à régler en espèces sur place et la mention « Commande reçue »
```

**US-06 — Saisie facultative du numéro de téléphone**
```gherkin
Étant donné le formulaire de validation de commande
Quand le client laisse le champ « Numéro de téléphone » vide et valide
Alors la commande est tout de même acceptée si le prénom est renseigné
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
Étant donné le gérant connecté sur son téléphone
Quand un client valide une nouvelle commande
Alors la commande apparaît immédiatement en haut de la liste avec le détail des plats, le prénom et une notification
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
| **MVP (Must)** | **US-01** Menu via QR code sans appli<br>**US-02** Statut disponible / épuisé<br>**US-03** Fiche plat (prix, photo, description, allergènes) | **US-04** Panier & validation<br>**US-05** Prénom & confirmation à l'écran | **US-07** Suivi du statut en ligne | **US-08** Connexion admin<br>**US-09** CRUD fiches repas<br>**US-10** Stock en 1 clic<br>**US-11** Liste commandes temps réel<br>**US-12** Bouton « commande prête » |
| *— Coupe MVP —* | *—————————————————* | *—————————————————* | *—————————————————* | *—————————————————* |
| **Version 2 (Should)** | — | **US-06** Téléphone facultatif<br>Blocage auto hors créneau `9h - 11h` | Notification push / alerte client (dont mode iPhone écran d'accueil) | Alerte sonore de secours / multi-appareils |
| **Bonus (Could)** | Mise en avant du 4e cari du vendredi | Limite anti-abus (quota par client) | Historique de la commande du jour | Statistiques des ventes / plats populaires |
| **Écarté (Won't)** | Compte client obligatoire | Paiement en ligne (CB / Stripe) | Suivi de livraison à domicile | Gestion multi-établissements |

---

## 5. Backlog produit

| Ordre | ID | Élément | Priorité | État |
| :---: | :--- | :--- | :--- | :--- |
| **1** | US-01 | Afficher le menu du jour via QR code (page web mobile sans compte) | **Must** | Prêt |
| **2** | US-03 | Afficher les fiches repas complètes (photo, description, prix, allergènes) | **Must** | Prêt |
| **3** | US-02 / US-10 | Gérer la disponibilité (stock) en temps réel en 1 clic | **Must** | Prêt |
| **4** | US-04 / US-05 | Composer le panier, saisir un prénom et valider la commande | **Must** | Prêt |
| **5** | US-08 | Authentifier le gérant sur l'interface d'administration | **Must** | Prêt |
| **6** | US-09 | Créer, modifier et supprimer les fiches repas (3 à 4 caris) | **Must** | Prêt |
| **7** | US-11 | Recevoir et consulter les commandes en temps réel sur téléphone | **Must** | Prêt |
| **8** | US-07 / US-12 | Signaler « commande prête » et mettre à jour le suivi client | **Must** | Prêt |
| **9** | US-06 | Permettre la saisie facultative du numéro de téléphone client | **Should** | À détailler |
| **10** | — | Restreindre automatiquement les réservations au créneau `9h - 11h` | **Should** | À détailler |
| **11** | — | Envoyer une notification push / alerte sonore de secours au gérant | **Should** | Idée |
| **12** | — | Mettre en place une protection anti-abus sur la validation de commande | **Could** | Idée |
| **13** | — | Ajouter un tableau de statistiques des plats les plus commandés | **Could** | Idée |
| **14** | — | Intégrer le paiement en ligne par carte bancaire | **Won't** | Écarté |
| **15** | — | Gérer la livraison à domicile | **Won't** | Écarté |

---

## 6. Règles de gestion

| Code | Règle de gestion | Détail |
| :--- | :--- | :--- |
| **RG-01** | **Créneau de réservation** | Les réservations de barquettes à emporter sont ouvertes de `9h` à `11h` (hors créneau, un message informe le client de la disponibilité). |
| **RG-02** | **Offre du jour** | Le snack propose environ `3` caris par jour, avec la possibilité d'activer un `4e` cari le vendredi. |
| **RG-03** | **Contenu obligatoire d'une fiche plat** | Chaque plat publié comporte un intitulé, un prix, une photo, une description et la liste explicite des allergènes. |
| **RG-04** | **Blocage sur rupture de stock** | Tout plat marqué indisponible par le gérant ne peut plus être ajouté au panier ni validé en commande. |
| **RG-05** | **Paiement sur place uniquement** | Aucun encaissement n'est effectué dans l'application : le règlement se fait exclusivement en espèces lors du retrait ou de la remise du plat. |
| **RG-06** | **Minimisation des données (RGPD)** | Aucun compte utilisateur n'est créé. Seul le prénom est requis pour identifier la commande ; le numéro de téléphone reste facultatif. |
| **RG-07** | **Sécurité d'administration** | Les actions de création/modification de plats, gestion de stock et changement de statut de commande sont strictement réservées au gérant authentifié. |
| **RG-08** | **Contrainte de coût et d'accès** | L'application repose sur un hébergement sans abonnement récurrent et reste accessible depuis n'importe quel navigateur mobile sans installation préalable. |
| **RG-09** | **Prévention des commandes abusives** | Une limitation anti-abus (contrôle de quantité maximale / anti-spam lors de la validation) encadre l'envoi des commandes. |
