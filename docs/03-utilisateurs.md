# Utilisateurs — Ti Payet Food

> [!NOTE]
> Analyse des utilisateurs, de leurs besoins et de l'écosystème local, issue du [cadrage](./01-cadrage.md) et du [compte rendu de réunion](./02-compte-rendu.md).

## Sommaire

- [1. Rôles et profils](#1-rôles-et-profils)
- [2. Personas](#2-personas)
- [3. Carte d'empathie](#3-carte-dempathie)
- [4. Parcours client](#4-parcours-client)
- [5. Benchmark (La Réunion)](#5-benchmark-la-réunion)

---

## 1. Rôles et profils

| Rôle | Description | Accès |
| :--- | :--- | :--- |
| **Client** | Scanne le QR code, consulte le menu du jour, passe commande et suit son statut | Page web publique (sans compte) |
| **Gérant** | Gère les fiches repas, met à jour les stocks et reçoit/traite les commandes en temps réel | Interface d'administration sécurisée |

---

## 2. Personas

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

- **Identité :** M. Payet, gérant du snack, travaille seul, cuisine dès `6h` pour assurer environ `200` repas par jour (`12h - 14h` et `16h - 21h`).
- **Contexte :** Reçoit les commandes sur son téléphone pendant qu'il cuisine (`9h - 11h` pour le midi, `16h - 19h` pour le soir), met à jour les plats et le stock en dehors des heures de rush.
- **Objectifs :** Ne plus répondre au téléphone pour les commandes, ne rater aucune commande, marquer un plat indisponible en quelques secondes.
- **Frustrations :** Le téléphone sonne sans arrêt pendant la préparation, erreurs de prise de commande, impossible de tout gérer seul en même temps.
- **Rapport au numérique :** Utilise surtout son téléphone au quotidien ; a besoin d'un outil très simple, sans formation.

> « Je veux que la commande arrive sur mon téléphone, sans que je lâche mes casseroles. »

---

## 3. Carte d'empathie

### Client du snack *(sur place ou commande via QR code / réseaux sociaux)*

| Dimension | Constats |
| :--- | :--- |
| **Ce qu'il voit** | File d'attente au comptoir le midi (`12h - 14h`), QR code sur le comptoir/vitrine ou lien sur Facebook/Instagram. |
| **Ce qu'il entend** | Le téléphone du snack occupé ou qui sonne sans réponse ; les clients qui demandent ce qu'il reste comme caris et quels sont les allergènes. |
| **Ce qu'il pense et ressent** | Envie de manger rapidement à sa pause ; crainte qu'il n'y ait plus son plat préféré ou que sa commande ne soit pas bien notée. |
| **Ce qu'il dit et fait** | Scanne le QR code ou ouvre le lien depuis Facebook/Instagram, consulte photos/prix/allergènes, commande entre `9h - 11h` (midi) ou `16h - 19h` (soir), laisse nom, prénom et téléphone, paie en espèces au retrait. |
| **Freins *(Douleurs)*** | Ligne saturée, attente au comptoir, devoir installer une appli ou créer un compte, doute sur la prise en compte, manque d'infos sur les allergènes ou ruptures. |
| **Gains *(Attentes)*** | Accès instantané sans téléchargement ni compte, menu clair et à jour en temps réel, confirmation immédiate et retrait rapide sans attente. |

### M. Payet *(Gérant du snack)*

| Dimension | Constats |
| :--- | :--- |
| **Ce qu'il voit** | Affluence soudaine le midi (`~200` repas/jour), commandes qui arrivent pendant qu'il cuisine seul dès `6h`, clients qui patientent devant le comptoir. |
| **Ce qu'il entend** | Le téléphone qui sonne sans arrêt pendant la préparation, les mêmes questions répétées (caris du jour, prix, allergènes, disponibilité). |
| **Ce qu'il pense et ressent** | Pression pendant le rush ; peur d'oublier une commande, de faire une erreur ou de se compliquer la tâche avec un outil trop complexe (et crainte des commandes non retirées). |
| **Ce qu'il dit et fait** | Cuisine et sert seul ; gère ses `3` caris en semaine et `4` le vendredi (cari poisson), met à jour les fiches/stocks et consulte la page « Commandes du jour » sur son téléphone. |
| **Freins *(Douleurs)*** | Appels incessants pendant la cuisine, erreurs de prise de commande, commandes non retirées sans prépaiement, coûts d'abonnement ou frais d'hébergement. |
| **Gains *(Attentes)*** | Consulter des commandes claires en temps réel sur son téléphone (nom, prénom, téléphone), basculer un plat en « épuisé » en un clic, zéro abonnement et prise en main immédiate. |

---

## 4. Parcours client

```mermaid
flowchart LR
    A["1. Ouvrir via QR code / lien"] --> B["2. Consulter le menu"]
    B --> C["3. Composer sa commande"]
    C --> D["4. Valider (9h-11h / 16h-19h)"]
    D --> E["5. Suivre sa commande"]
    E --> F["6. Récupérer et payer"]
```

*Pour chaque étape : ce que le client ressent et ce qui peut bloquer.*

| Étape | Ressenti | Freins / risques potentiels |
| :--- | :--- | :--- |
| **1. Ouvrir via QR code ou lien (Facebook / Instagram)** | Curiosité, gain de temps | QR code mal placé ou abîmé, pas de réseau |
| **2. Consulter le menu** | Envie, besoin de choisir vite | Plat déjà épuisé, allergènes introuvables |
| **3. Composer sa commande** | Maîtrise, confiance | Panier peu clair, trop d'étapes |
| **4. Valider** *(midi `9h - 11h` / soir `16h - 19h`)* | Incertitude (*« est-ce bien reçu ? »*) | Saisie nom/prénom/téléphone, commande hors créneau |
| **5. Suivre sa commande** | Attente, vérification | Devoir actualiser la page ou douter que la commande soit prête |
| **6. Récupérer et payer** | Soulagement ou agacement selon l'attente | Paiement en espèces uniquement au retrait, manque de monnaie |

---

## 5. Benchmark (La Réunion)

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
