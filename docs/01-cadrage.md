# Cadrage du projet — Snack traiteur

> [!NOTE]
> Document de cadrage initial présentant l'analyse **QQOQCCP**, la matrice **SWOT** et les **points de vigilance** du projet de commande par QR code.

## Sommaire

- [1. Méthode QQOQCCP](#1-méthode-qqoqccp)
- [2. Analyse SWOT](#2-analyse-swot)
- [3. Points à prévoir](#3-points-à-prévoir)

---

## 1. Méthode QQOQCCP

### Qui ?

- Le snack traiteur.
- Les clients du midi commandent en scannant le QR code.
- Une seule personne reçoit les commandes.

### Quoi ?

- Une application de commande en ligne accessible par QR code, ouvrant une page web.
- Réception des commandes en temps réel sur téléphone.
- Gestion des fiches repas : création, modification, prix et disponibilité.
- Solution **sans abonnement**.

### Où ?

- Sur place, via le QR code disposé sur les tables.

### Quand ?

- Surtout le midi.

### Comment ?

- Le client scanne le QR code, arrive sur une page web, consulte le menu, compose sa commande et valide *(hébergement Cloudflare à confirmer)*.
- Le gérant reçoit la commande sur son téléphone avec une notification.
- Le gérant administre les fiches repas depuis une interface dédiée.

### Combien ?

- Contrainte de coût : **pas d'abonnement**.

### Pourquoi ?

- Les clients appellent en masse le midi, ce qui surcharge le snack et fait perdre du temps.
- **Objectif :** réduire les erreurs de prise de commande et gagner du temps pendant le service.

---

## 2. Analyse SWOT

### Forces *(interne, positif)*

- Résout un vrai problème : téléphone saturé le midi et perte de temps.
- Rien à installer pour le client.
- Sans abonnement, hébergement gratuit possible.
- Sur mesure : fiches repas gérées directement par le gérant.
- Commandes reçues en temps réel sur téléphone.

### Faiblesses *(interne, négatif)*

- Paiement à la remise uniquement.
- Limites techniques de l'hébergement gratuit.
- **iPhone :** application à ajouter à l'écran d'accueil pour recevoir les notifications.
- Un seul gérant, une seule personne pour la maintenance.
- Dépend d'internet, pas de livraison.

### Opportunités *(externe, positif)*

- Le QR code est devenu un geste courant pour les clients.
- Évolutions possibles : paiement en ligne, plat du jour, commande à l'avance, statistiques.
- Solution réutilisable pour d'autres commerces.
- Réalisation concrète pour le portfolio **CDA**.

### Menaces *(externe, négatif)*

- Plateformes de commande (avec commission) et menus QR déjà existants.
- Conditions des offres d'hébergement gratuit susceptibles d'évoluer.
- Commandes fantaisistes ou pannes en plein service.
- Clients habitués à passer commande par téléphone.
- Contraintes **RGPD** en cas de conservation des noms ou numéros de téléphone.

---

## 3. Points à prévoir

> [!IMPORTANT]
> Mesures identifiées pour sécuriser le fonctionnement en production :

- [ ] Mettre en place une limite anti-abus sur les commandes.
- [ ] Prévoir un mode de secours (alarme sonore ou second appareil).
- [ ] Acquérir un nom de domaine dédié à terme.
- [ ] Collecter le minimum de données personnelles (nom, prénom et téléphone uniquement, sans compte, avec purge à `30` jours).
