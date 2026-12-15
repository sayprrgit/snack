# Maquette — Snack Ti Payet

> [!NOTE]
> Ce livrable décrit les écrans et le parcours de la maquette mobile du MVP. Le schéma d'architecture technique est dans [05-specs-techniques.md](./05-specs-techniques.md#3-schéma-darchitecture).

## Sommaire

- [1. Espace Figma](#1-espace-figma)
- [2. Parcours des écrans](#2-parcours-des-écrans)
- [3. Écrans à maqueter](#3-écrans-à-maqueter)
- [4. Schéma de navigation](#4-schéma-de-navigation)
- [5. Règles d'interface](#5-règles-dinterface)

---

## 1. Espace Figma

[Ouvrir l'espace de fichiers Figma de l'équipe](https://www.figma.com/files/team/1714601651003924547/recents-and-sharing/recently-viewed)

> [!IMPORTANT]
> Ce lien ouvre l'espace de fichiers de l'équipe, pas un fichier de maquette précis. Remplacer ce lien par l'URL de partage du fichier Figma dès que l'équipe aura créé ou choisi ce fichier.

## 2. Parcours des écrans

| Rôle | Parcours |
| :--- | :--- |
| **Client** | QR code ou lien social → menu du jour → fiche plat → panier → nom, prénom et téléphone → confirmation → page de suivi. |
| **Gérant** | Connexion → page « Commandes du jour » → mise à jour des statuts ; accès au menu et à la disponibilité des plats. |

## 3. Écrans à maqueter

| Écran | Contenu et actions principales |
| :--- | :--- |
| **Menu du jour** | Nom du snack, service midi/soir, plats disponibles ou épuisés, photo, description, prix et allergènes ; ajout au panier. |
| **Panier et validation** | Plats et quantités, total, créneau ouvert, champs nom/prénom/téléphone, rappel « paiement en espèces au retrait ». Aucun compte client. |
| **Confirmation** | Numéro de commande et code/lien de suivi, récapitulatif et montant à payer au retrait. |
| **Suivi client** | État « reçue », « en préparation », « prête » ou « retirée », actualisé automatiquement. |
| **Connexion gérant** | Écran d'accès protégé ; aucune fonction d'administration n'est accessible sans authentification. |
| **Commandes du jour** | Liste lisible sur téléphone : statut, heure, plats, nom, prénom et téléphone ; actions « En préparation » et « Commande prête ». |
| **Gestion du menu** | Catalogue des plats, modification d'une fiche, ajout de photo et bascule disponible/épuisé. |

### Esquisse basse fidélité — Client

```text
┌──────────────────────────────┐
│ Snack Ti Payet                │
│ Menu du jour · Service midi   │
├──────────────────────────────┤
│ [Photo] Cari du jour          │
│ Description · Allergènes      │
│ Prix                          │
│ [ Ajouter au panier ]         │
├──────────────────────────────┤
│ [Voir mon panier · quantité]  │
└──────────────────────────────┘

Validation
Nom · Prénom · Téléphone
Total à régler en espèces au retrait
[Confirmer la commande]
```

### Esquisse basse fidélité — Gérant

```text
┌──────────────────────────────┐
│ Commandes du jour             │
│ Mise à jour automatique       │
├──────────────────────────────┤
│ Reçue · heure · code          │
│ Nom, prénom, téléphone        │
│ Plats et quantités            │
│ [En préparation] [Prête]      │
├──────────────────────────────┤
│ Menu · Disponibilités         │
└──────────────────────────────┘
```

## 4. Schéma de navigation

```mermaid
flowchart LR
    Acces["QR code ou lien social"] --> Menu["Menu du jour"]
    Menu --> Fiche["Fiche plat"]
    Fiche --> Panier["Panier"]
    Menu --> Panier
    Panier --> Infos["Nom, prénom, téléphone"]
    Infos --> Confirmation["Confirmation et code de suivi"]
    Confirmation --> Suivi["Page de suivi client"]

    Connexion["Connexion gérant"] --> Commandes["Commandes du jour"]
    Commandes --> Statut["Reçue → En préparation → Prête → Retirée"]
    Connexion --> Administration["Menu et disponibilité des plats"]
```

## 5. Règles d'interface

- Conception mobile en priorité, lisible pendant le service et utilisable sans installer d'application.
- Afficher clairement les allergènes, le prix et la disponibilité avant l'ajout au panier.
- Montrer le paiement en espèces au retrait avant la confirmation.
- Rafraîchir les pages de suivi périodiquement ; ne pas prévoir de notification, d'alerte sonore ni de WhatsApp.
- Le schéma technique complet figure dans [05-specs-techniques.md, section 3](./05-specs-techniques.md#3-schéma-darchitecture).
