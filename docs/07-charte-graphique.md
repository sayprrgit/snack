# Charte graphique — Ti Payet Food

> [!NOTE]
> Cette charte reprend le Design B « Comptoir électrique » fourni pour la maquette. La planche de référence est conservée dans [`assets/design-b-comptoir-electrique.png`](./assets/design-b-comptoir-electrique.png).

## Sommaire

- [1. Intention](#1-intention)
- [2. Palette de couleurs](#2-palette-de-couleurs)
- [3. Typographies](#3-typographies)
- [4. Composants et états](#4-composants-et-états)
- [5. Mise en page responsive](#5-mise-en-page-responsive)
- [6. Règles métier visibles](#6-règles-métier-visibles)

---

## 1. Intention

Le Design B associe un fond clair et des surfaces blanches à une encre violette profonde. Le citron porte les actions principales et les bandeaux du menu ; menthe, abricot et lilas différencient les disponibilités, la préparation et l'information.

## 2. Palette de couleurs

| Couleur | Valeur | Usage |
| :--- | :--- | :--- |
| Encre | `#281934` | Texte fort, barre d'en-tête gérant, actions secondaires principales. |
| Citron | `#E6F583` | Action principale, sélection active, bandeau du menu. |
| Brume | `#F7F4FA` | Fond de page. |
| Abricot | `#FFDFB4` | Statut « En préparation ». |
| Menthe | `#D8F2E6` | Statut disponible, commande prête, information de retrait. |
| Lilas | `#E9DEF6` | Informations secondaires et repères complémentaires. |
| Blanc | `#FFFFFF` | Cartes, champs et surfaces principales. |

Les mêmes valeurs sont définies comme variables CSS dans la maquette finale [`prototype/index.html`](../prototype/index.html).

## 3. Typographies

| Rôle | Police | Traitement |
| :--- | :--- | :--- |
| Titres et nom de marque | Manrope | Gras, resserré, signature visuelle. |
| Texte, prix, champs et commandes | Inter | Régulier ou semi-gras, lisible à petite taille. |

La maquette utilise les polices si elles sont disponibles sur le poste, puis une police sans empattement système en remplacement.

## 4. Composants et états

- **Action principale :** fond citron, bordure encre, libellé encre.
- **Action secondaire :** fond encre et texte blanc, ou surface lilas selon le contexte.
- **Cartes repas :** fond blanc, bordure lilas très claire, photo en tête, nom, prix, description courte, disponibilité et action.
- **Disponibilité :** menthe pour « Disponible », gris doux pour « Épuisé ».
- **Commande :** lilas pour « Reçue », abricot pour « En préparation », menthe pour « Prête ».
- **Rayons :** angles légèrement arrondis ; bordures fines ; ombres discrètes dans la prévisualisation.
- **États clavier :** contour visible sur les commandes interactives ; lien d'accès direct au contenu.

## 5. Mise en page responsive

- **Bureau :** aperçu au format `16:9`, grille de trois colonnes pour les plats.
- **Téléphone :** cadre `390 × 844`, grille de deux colonnes ; les plats ont la même importance visuelle.
- **Écran très étroit :** la grille passe à une colonne pour garder les libellés lisibles.
- **Parcours client :** menu, détail, panier, confirmation et suivi.
- **Parcours gérant :** accès simulé, commandes du jour, catalogue et édition de fiche.

## 6. Règles métier visibles

- La commande client ne demande que le nom, le prénom et le téléphone ; aucun compte n'est créé.
- Le paiement est indiqué en espèces au retrait ; aucun paiement en ligne n'est proposé.
- Le suivi se consulte sur la page de commande ; aucune notification, aucun son et aucun WhatsApp.
- Les prix et plats de démonstration sont fictifs ; le snack doit confirmer prix, allergènes et photographies avant la mise en production.
- Le prototype est une page autonome : il simule les interactions dans le navigateur, sans stockage durable ni connexion à un serveur.
