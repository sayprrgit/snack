# Maquette — Snack Ti Payet

> [!NOTE]
> Ce livrable rassemble le nouveau design Créole, son wireframe et la maquette interactive en téléphone et en bureau 16:9. Le schéma d'architecture technique est dans [05-specs-techniques.md](./05-specs-techniques.md#3-schéma-darchitecture).

## Sommaire

- [1. Espace Figma](#1-espace-figma)
- [2. Parcours des écrans](#2-parcours-des-écrans)
- [3. Écrans à maqueter](#3-écrans-à-maqueter)
- [4. Schéma de navigation](#4-schéma-de-navigation)
- [5. Règles d'interface](#5-règles-dinterface)
- [6. Fichiers de maquette](#6-fichiers-de-maquette)

---

## 1. Espace Figma

[Ouvrir la maquette Figma Snack Ti Payet](https://www.figma.com/design/2PbM3Vio9Dy2e9dpgvZXi4/Snack-Ti-Payet-%E2%80%94-Maquettes-design?node-id=0-1&t=xGFg9Yl90yrLnQqD-1)


## 2. Parcours des écrans

| Rôle | Parcours |
| :--- | :--- |
| **Client** | QR code ou lien social → menu du jour → fiche plat → panier → nom, prénom et téléphone → confirmation → page de suivi. |
| **Gérant** | Connexion → page « Commandes du jour » → mise à jour des statuts ; accès au menu et à la disponibilité des plats. |

## 3. Écrans à maqueter

| Écran | Contenu et actions principales |
| :--- | :--- |
| **Menu du jour** | En-tête Ti Payet Food, service du midi, trois cartes de plats équivalentes avec photo, description, prix, disponibilité et ajout au panier. |
| **Panier et validation** | Plats et quantités, total, créneau ouvert, champs nom/prénom/téléphone, rappel « paiement en espèces au retrait ». Aucun compte client. |
| **Confirmation** | Numéro de commande et code/lien de suivi, récapitulatif et montant à payer au retrait. |
| **Suivi client** | État « reçue », « en préparation », « prête » ou « retirée », actualisé automatiquement. |
| **Connexion gérant** | Écran d'accès protégé ; aucune fonction d'administration n'est accessible sans authentification. |
| **Commandes du jour** | Liste lisible sur téléphone : statut, heure, plats, nom, prénom et téléphone ; actions « En préparation » et « Commande prête ». |
| **Gestion du menu** | Catalogue des plats, modification d'une fiche, ajout de photo et bascule disponible/épuisé. |

### Esquisse basse fidélité — Menu client

```text
┌──────────────────────────────┐
│ Ti Payet Food       Menu      │
│ Les caris du jour · Midi      │
├──────────────────────────────┤
│ [Plat 1]  [Plat 2]            │
│ Nom · prix  Nom · prix        │
│ Dispo.    Dispo.              │
│ [Ajouter] [Ajouter]           │
│                              │
│ [Plat 3]  [Plat 4*]           │
│ Nom · prix  Nom · prix        │
│ Épuisé    Dispo.              │
│ [Détails] [Ajouter]           │
├──────────────────────────────┤
│ [Voir mon panier · quantité]  │
└──────────────────────────────┘

* Exemple du vendredi ; le nombre de plats varie selon le menu du jour.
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
- Présenter tous les plats à égalité : cartes horizontales sur téléphone, trois cartes de même taille sur bureau 16:9, sans plat vedette.
- Afficher clairement les allergènes, le prix et la disponibilité avant l'ajout au panier.
- Montrer le paiement en espèces au retrait avant la confirmation.
- Rafraîchir les pages de suivi périodiquement ; ne pas prévoir de notification, d'alerte sonore ni de WhatsApp.
- Reprendre la palette, les typographies et les composants de la [charte graphique du nouveau design](./07-charte-graphique.md). Les captures d'écran et wireframes fournis sont dans [`assets/design-final/`](./assets/design-final/).
- Le schéma technique complet figure dans [05-specs-techniques.md, section 3](./05-specs-techniques.md#3-schéma-darchitecture).

## 6. Fichiers de maquette

| Livrable | Fichier | Utilisation |
| :--- | :--- | :--- |
| Maquette finale interactive | [`prototype/index.html`](../prototype/index.html) | Parcours client et gérant ; bascule téléphone `390 × 844` / bureau `16:9`. |
| Wireframe interactif | [`prototype/wireframe.html`](../prototype/wireframe.html) | Structure et interactions en niveaux de gris, avant habillage graphique. |
| Captures finales Figma | [`assets/design-final/`](./assets/design-final/) | 11 écrans graphiques mobiles et leurs 11 wireframes. |
| Charte graphique | [`07-charte-graphique.md`](./07-charte-graphique.md) | Palette crème/terracotta/turquoise, Nunito et composants responsive. |

Le bureau est prévisualisé au ratio `16:9` ; la bascule téléphone garde un cadre de `390 × 844`. Les fichiers HTML s'ouvrent directement dans un navigateur. Les actions simulent les écrans en mémoire : aucune commande n'est transmise ni enregistrée.

> [!NOTE]
> Le visuel source mentionne une confirmation par SMS et montre une cloche de notification. Ces fonctions ont été retirées de la maquette pour respecter les règles métier : suivi sur la page « Commandes du jour », sans notification ni WhatsApp.
