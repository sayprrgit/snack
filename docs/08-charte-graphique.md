# Charte graphique — Ti Payet Food

> [!NOTE]
> Cette version reprend le nouveau design « Créole » fourni en captures Figma. Les 11 écrans graphiques et 11 wireframes sources sont conservés dans [`assets/design-final/`](./assets/design-final/).

## Sommaire

- [1. Direction visuelle](#1-direction-visuelle)
- [2. Palette de couleurs](#2-palette-de-couleurs)
- [3. Typographies](#3-typographies)
- [4. Composants](#4-composants)
- [5. Déclinaisons responsive](#5-déclinaisons-responsive)
- [6. Règles métier](#6-règles-métier)

---

## 1. Direction visuelle

Le nouveau design évoque la cuisine réunionnaise avec des fonds crème, des cartes chaleureuses, des photos de plats, des accents terracotta et turquoise, des boutons arrondis et des ombres douces. Les écrans client et gérant partagent la même palette.

## 2. Palette de couleurs

| Couleur | Valeur | Usage |
| :--- | :--- | :--- |
| Crème | `#F6EBDD` | Fond principal de l’application. |
| Surface ivoire | `#FFF9F2` | Cartes, formulaires et surfaces de contenu. |
| Encre chaude | `#2B1D16` | Titres, texte principal et navigation gérant. |
| Terracotta | `#C4572E` | Actions principales, marque et statut « prête ». |
| Terracotta foncé | `#A34320` | Bord inférieur et profondeur des boutons principaux. |
| Turquoise | `#1D7C7A` | Disponibilité, informations et actions secondaires. |
| Miel | `#E9A93B` | Prix, accents et statuts intermédiaires. |
| Texte secondaire | `#81766D` | Descriptions et métadonnées. |

Ces valeurs sont définies comme variables CSS dans [`src/styles.css`](../src/styles.css) pour l'application. Le prototype HTML autonome conserve ses propres styles pour l'aperçu.

## 3. Typographies

| Rôle | Police | Traitement |
| :--- | :--- | :--- |
| Titres, marque et actions | Nunito | Extra-gras à noir, formes rondes et lisibles. |
| Texte, formulaires et détails | Nunito | Régulier à gras. |

La police Nunito variable est embarquée localement dans [`prototype/assets/creole/`](../prototype/assets/creole/) et utilisée par l'application, sans requête vers un fournisseur de polices externe.

## 4. Composants

- **Cartes repas :** surface ivoire, rayon généreux, photo réelle, nom, prix, courte description, statut et action d’ajout.
- **Action principale :** bouton terracotta, texte blanc, forme pilule et bord inférieur foncé.
- **Disponibilité :** libellé et point turquoise pour « Disponible » ; atténuation et libellé « Épuisé » pour un plat indisponible.
- **Informations de retrait :** panneau turquoise clair avec l’indication « espèces uniquement au retrait ».
- **Formulaires :** champs blancs arrondis, labels en capitales espacées et bordures discrètes.
- **Navigation gérant :** barre encre chaude ; accès aux commandes, au menu et retour au menu public. Aucun contrôle de notification.
- **Imagerie :** photos et pictogrammes locaux issus du contexte Figma ; aucun lien temporaire Figma n’est utilisé au runtime.

## 5. Déclinaisons responsive

- **Téléphone :** aperçu `375 × 844`, comme les écrans Figma, cartes repas horizontales et actions accessibles au bas de l’écran.
- **Bureau :** aperçu au ratio `16:9`, trois cartes de plats équivalentes visibles côte à côte.
- **Écrans de détail :** composition verticale sur téléphone et deux colonnes lorsque la largeur le permet.
- **Gérant :** commandes sous forme de cartes sur téléphone et grille sur bureau ; catalogue adaptable à trois colonnes.

## 6. Règles métier

- La commande client demande uniquement le prénom, le nom et le téléphone ; aucun compte client n’est créé.
- Le paiement est indiqué en espèces au retrait ; aucun paiement en ligne n’est présenté.
- Les statuts de préparation restent réservés à l'écran gérant « Commandes du jour ». Le client voit une confirmation simple, sans page ni code de suivi ; aucune notification, SMS ou WhatsApp n'est prévu.
- Le seed local et les prototypes HTML utilisent des plats et prix fictifs ; le menu distant principal démarre vide. Toute transformation ultérieure en vrai service nécessitera des fiches métier et allergènes vérifiés par un exploitant réel.
- Les prototypes HTML simulent les interactions en mémoire. L'application React utilise l'API Worker et D1 configurée pour l'environnement lancé.
