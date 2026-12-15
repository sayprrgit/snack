# Compte rendu de réunion — Ti Payet Food

- **Projet :** Application de commande par QR code pour le snack traiteur
- **Date et participants :** *À compléter*

## Sommaire

- [1. Synthèse de la réunion](#1-synthèse-de-la-réunion)
- [2. Points à confirmer](#2-points-à-confirmer)
- [3. Parcours client](#3-parcours-client)
- [4. Personas](#4-personas)
- [5. Benchmark](#5-benchmark)

---

## 1. Synthèse de la réunion

### Fonctionnement

- **QR code :** emplacement à décider (option envisagée : sur les tables).
- **Offre du jour :** environ 3 caris, possibilité d'un 4e le vendredi.
- **Horaires notés :** cuisine à `6h`, service `18h - 21h` *(à clarifier)*.
- **Réservations :** possibles de `9h` à `11h`.
- **Paiement :** en espèces uniquement.

### Fiches repas

Chaque plat comporte :
- La liste des allergènes
- Le prix
- La photo
- La description

> Les fiches doivent être modifiables par le gérant.

### Gestion du stock

- Gestion du stock simple.
- Le gérant doit pouvoir indiquer facilement quand un plat est indisponible.

### Informations client

- Recueillir le numéro de téléphone du client, si possible.

### Réception des commandes

- Réception en temps réel sur le téléphone du gérant (avec notification), personne référente à confirmer *(nom non précisé dans les notes)*.

### Coût

- **400 €**, en paiement unique.

---

## 2. Points à confirmer

> [!WARNING]
> Éléments restant à clarifier avec le client avant la phase de conception :

- [ ] **Emplacement du QR code :** tables, comptoir ou les deux ?
- [ ] **Signification des horaires :** « 6h cuisine » correspond-il au début de la préparation ? « 18h-21h » au service du soir ?
- [ ] **Réception des commandes :** valider le mode de notification sur le téléphone du gérant et identifier la personne référente.
- [ ] **Offre du vendredi :** le 4e cari est-il confirmé ou seulement envisagé ?

---

## 3. Parcours client

```mermaid
flowchart LR
    A["1. Scanner le QR code"] --> B["2. Consulter le menu"]
    B --> C["3. Composer sa commande"]
    C --> D["4. Valider (9h - 11h)"]
    D --> E["5. Être prévenu"]
    E --> F["6. Récupérer et payer"]
```

*Pour chaque étape : ce que le client ressent et ce qui peut bloquer.*

| Étape | Ressenti | Freins / risques potentiels |
| :--- | :--- | :--- |
| **1. Scanner le QR code** | Curiosité, gain de temps | QR code mal placé ou abîmé, pas de réseau |
| **2. Consulter le menu** | Envie, besoin de choisir vite | Plat déjà épuisé, allergènes introuvables |
| **3. Composer sa commande** | Maîtrise, confiance | Panier peu clair, trop d'étapes |
| **4. Valider** *(réservation de 9h à 11h)* | Incertitude (*« est-ce bien reçu ? »*) | Demande du numéro de téléphone, commande hors horaires |
| **5. Être prévenu** | Impatience | Pas de nouvelles, notification non reçue |
| **6. Récupérer et payer** | Soulagement ou agacement selon l'attente | Paiement en espèces uniquement, manque de monnaie |

---

## 4. Personas

> [!NOTE]
> Personas fictifs mais crédibles, construits à partir des éléments recueillis en réunion. **À valider avec le gérant.**

### Persona 1 : Le client du midi pressé

- **Identité :** Kevin, 32 ans, technicien travaillant à proximité du snack.
- **Contexte :** Réserve entre `9h` et `11h` depuis son téléphone au bureau, puis passe récupérer son repas à la pause de midi.
- **Objectifs :** Être servi vite, être sûr qu'il reste du cari, ne pas faire la queue.
- **Frustrations :** La ligne du snack est occupée quand il appelle ; il ne sait pas si sa commande est bien prise en compte.
- **Rapport au numérique :** À l'aise, utilise son smartphone au quotidien pour consulter des pages web et commander rapidement.

> « Je commande avant 11h et je passe récupérer, sans attendre au téléphone. »

---

### Persona 2 : Le client sur place

- **Identité :** Nadia, 45 ans, vient manger au snack plusieurs fois par semaine.
- **Contexte :** Assise à une table, scanne le QR code avec son téléphone pour voir les plats du jour et payer en espèces à la fin.
- **Objectifs :** Choisir son plat sans attendre au comptoir, voir les prix et les photos.
- **Frustrations :** Ne connaît pas toujours les plats du jour, attend qu'on prenne sa commande aux heures d'affluence.
- **Rapport au numérique :** À l'aise avec un smartphone, mais n'aime pas créer de compte ni installer d'application.

> « Je scanne, je choisis, c'est tout. Pas d'application à télécharger. »

---

### Persona 3 : Le client attentif aux allergènes

- **Identité :** Marc, 38 ans, père de famille, commande pour toute sa famille.
- **Contexte :** Consulte le menu chez lui avant de réserver, ou sur place via le QR code.
- **Objectifs :** Connaître les allergènes de chaque plat, savoir ce qui est disponible, commander pour plusieurs personnes.
- **Frustrations :** Doit demander au comptoir la composition de chaque plat ; les informations ne sont pas toujours à jour.
- **Rapport au numérique :** À l'aise, lit les fiches avec attention (photo, description, prix).

> « Je veux savoir ce qu'il y a dans le plat avant de commander. »

---

### Persona 4 : Le gérant

- **Identité :** La gérante du snack, 48 ans, cuisine dès `6h` et s'occupe aussi du service.
- **Contexte :** Reçoit les commandes sur son téléphone pendant le service de midi, met à jour les plats et le stock en dehors des heures de rush.
- **Objectifs :** Ne plus perdre de temps au téléphone, ne rater aucune commande, marquer un plat indisponible en quelques secondes.
- **Frustrations :** Le téléphone sonne sans arrêt le midi, erreurs de prise de commande, impossibilité de tout gérer en même temps.
- **Rapport au numérique :** Utilise surtout son téléphone au quotidien ; a besoin d'un outil très simple, sans formation.

> « Je veux que la commande arrive sur mon téléphone, sans que je lâche mes casseroles. »

---

## 5. Benchmark

> [!NOTE]
> Comparaison de **3 solutions existantes à La Réunion** sur des critères utiles au projet (**accès sans installation**, **coût sans abonnement**, **clarté des fiches repas / allergènes**, **gestion du stock** et **paiement en espèces sur place**).

### Vue d'ensemble comparative

| Critère | BarkètPlace | ZotSnack | Zot Livraison |
| :--- | :---: | :---: | :---: |
| **Adaptée aux snacks / caris péi** | ✅ Oui | ✅ Oui | ⚠️ Généraliste (multi-restos) |
| **Sans application / sans compte** | ⚠️ Appli mobile + site | ✅ Web | ❌ Appli + compte |
| **Sans abonnement / frais tiers** | ⚠️ Plateforme tierce | ⚠️ Frais bancaires (Stripe/SumUp) | ❌ Commissions / frais |
| **Stock & plats du jour en direct** | ✅ Oui | ✅ Oui | ⚠️ Catalogue fixe |
| **Paiement en espèces sur place** | ⚠️ Info affichée (selon snack) | ❌ Paiement en ligne | ⚠️ Selon commande / livraison |

---

### 1. BarkètPlace *(La Réunion — recherche et commande de barquettes / snacks)*

- **Ce qu'on garde :**
  - Positionnement 100 % adapté aux snacks réunionnais et aux plats du jour (cari, rougail, barquettes).
  - Suivi des stocks restants en temps réel pour éviter au client de se déplacer pour rien.
  - Affichage clair des horaires d'ouverture et des moyens de paiement acceptés.
- **Ce qu'on évite :**
  - Logique d'annuaire multi-établissements où le client est exposé aux snacks concurrents.
  - Passage par une application mobile externe plutôt qu'un accès direct par QR code sur place.

### 2. ZotSnack *(La Réunion — prise de commande à l'avance pour snacks péi)*

- **Ce qu'on garde :**
  - Commande à l'avance pensée pour fluidifier le rush du midi et limiter l'attente au comptoir.
  - Gestion simple des menus, prix, descriptions et disponibilités en temps réel par le gérant.
  - Réception de tickets de commande clairs et lisibles pour la cuisine, sans commission sur les articles.
- **Ce qu'on évite :**
  - Paiement en ligne via prestataires externes (Stripe, SumUp), inadapté au paiement en espèces uniquement.
  - Dépendance à une plateforme tierce plutôt qu'à un outil autonome appartenant au snack.

### 3. Zot Livraison *(La Réunion — commande et livraison de repas)*

- **Ce qu'on garde :**
  - Fiches repas structurées (photo, description, prix) et suivi clair du statut de la commande.
  - Possibilité de paiement à la remise sur certaines commandes.
- **Ce qu'on évite :**
  - Modèle centré sur la livraison avec commissions et frais de service.
  - Obligation d'utiliser une application tierce et un compte client pour passer commande.
  - Interface dense conçue pour de nombreux restaurants plutôt qu'une carte courte du jour (3 à 4 caris).
