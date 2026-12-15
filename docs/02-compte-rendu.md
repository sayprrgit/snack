# Compte rendu de réunion — Snack Ti Payet (Ti Payet Food)

- **Projet :** Application de commande par QR code et lien web pour le snack traiteur
- **Date :** 14 décembre 2026
- **Participants :** M. Payet, gérant (client) ; l'équipe projet

## Sommaire

- [1. Synthèse de la réunion](#1-synthèse-de-la-réunion)
- [2. Décisions prises](#2-décisions-prises)
- [3. Points à éclaircir](#3-points-à-éclaircir)
- [4. Plan d'actions](#4-plan-dactions)

---

## 1. Synthèse de la réunion

### Le snack aujourd'hui

- **Horaires d'ouverture :** `12h - 14h` le midi, puis `16h - 21h` le soir *(où les invendus du midi sont également vendus)*.
- **Volume d'activité :** environ **200 repas par jour**.
- **Offre du jour :** `3` caris en semaine, `4` le vendredi avec un **cari poisson** *(les plats changent peu)*.
- **Organisation :** M. Payet travaille seul et souhaite le rester ; il commence la cuisine vers `6h`.

### Problème identifié

- Le gérant ne veut plus recevoir d'appels téléphoniques pour les commandes : il cuisine en même temps.

### Fonctionnement attendu

- **Canaux d'accès :** par **QR code** (emplacement à valider : comptoir, tables, vitrine) et par **lien partagé sur Facebook et Instagram**.
- **Créneaux de commande :** `9h - 11h` pour le service du midi, et `16h - 19h` pour le service du soir.
- **Fiches repas :** chaque plat comporte un nom, une photo, un prix, une courte description et la liste des allergènes *(modifiables directement par le gérant)*.
- **Gestion du stock :** gestion simple permettant au gérant d'indiquer lui-même en un geste qu'un plat n'est plus disponible.
- **Informations client :** pour chaque commande, le gérant souhaite voir le **nom**, le **prénom** et le **numéro de téléphone** du client.
- **Réception des commandes :** consultation en temps réel sur le téléphone du gérant *(aucun système de notifications requis)*.

### Contraintes

- **Paiement :** en espèces uniquement au retrait — **pas de paiement en ligne**.
- **Budget :** **400 €** en paiement unique ; si possible, **aucun frais d'hébergement**.
- **Délai :** mise en service le plus vite possible.

---

## 2. Décisions prises

- **Pas de paiement en ligne** (espèces uniquement au retrait).
- **Pas de compte client :** le **nom**, le **prénom** et le **téléphone** suffisent pour commander.
- **Gestion autonome :** le gérant gère seul les fiches repas et les disponibilités.
- **Double accès :** via **QR code** sur place et via **lien sur les réseaux sociaux** (Facebook et Instagram).
- **Offre du vendredi :** `4e` cari confirmé avec le **cari poisson**.

---

## 3. Points à éclaircir

> [!WARNING]
> Éléments à valider avec M. Payet avant la phase de développement :

| Sujet | Question | Proposition à faire au client | Statut |
| :--- | :--- | :--- | :---: |
| **Emplacement du QR code** | Comptoir, tables, vitrine ? | Comptoir et vitrine, plus le lien sur Facebook et Instagram | ⏳ À confirmer |
| **Suivi côté gérant** | Comment M. Payet consulte-t-il les arrivées de commandes ? | Page « Commandes du jour » ouverte sur son téléphone, mise à jour en temps réel (sans notification) | ⏳ À confirmer |
| **Service du soir** | Commandes du soir ou uniquement les invendus ? | Commandes du soir (`16h - 19h`) incluses dans le MVP, à confirmer | ⏳ À confirmer |
| **Commandes non retirées** | Que faire sans paiement à l'avance ? | Le gérant marque « non retirée » ; plus tard, pouvoir bloquer un numéro qui ne vient jamais | ⏳ À confirmer |
| **Données des clients (RGPD)** | Combien de temps les garder ? | Supprimer les commandes de plus de `30` jours et afficher une mention d'information sur le formulaire | ⏳ À confirmer |
| **Allergènes** | Qui fournit la liste ? | Le client envoie la composition de chaque plat | ⏳ À confirmer |
| **Heure de retrait** | Le client choisit-il un créneau précis ou vient-il librement sur les horaires d'ouverture ? | Retrait libre sur les créneaux d'ouverture (`12h - 14h` / `16h - 21h`) dans le MVP, à confirmer | ⏳ À confirmer |
| **Plafond de commandes** | Faut-il fixer une limite de commandes ou de barquettes par service ? | Bascule manuelle des stocks par plat, ou plafond par service paramétrable côté gérant, à confirmer | ⏳ À confirmer |
| **Fermeture exceptionnelle** | Comment bloquer les commandes lors d'un congé ou d'un imprévu ? | Bouton « Fermer les commandes » dans l'interface gérant avec message affiché aux clients | ⏳ À confirmer |

---

## 4. Plan d'actions

| Acteur | Action | Échéance | Moyen |
| :--- | :--- | :--- | :--- |
| **Équipe** | Envoyer ce compte rendu au client | Sous 24 h | E-mail |
| **Client** | Valider ou corriger le compte rendu | Avant la séquence 3 | Réponse à l'e-mail |
| **Client** | Envoyer la liste des plats avec photos et allergènes | Avant la séquence 3 | E-mail |
| **Équipe** | Proposer le périmètre du MVP | Réunion de validation | Présentation au client |

---

> [!NOTE]
> Les **personas**, la **carte d'empathie**, le **parcours client** et le **benchmark** sont regroupés dans [03-utilisateurs.md](./03-utilisateurs.md).
