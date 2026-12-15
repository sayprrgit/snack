# Règles du projet — Snack Ti Payet

## 1. Workflow Git (Commit & Push systématiques)

- À chaque ajout, modification ou correction validée, enchaîner systématiquement :
  1. `git add` des fichiers concernés
  2. `git commit` en respectant la syntaxe du dépôt
  3. `git push` sur la branche active (`main`)

### Syntaxe des messages de commit

Format obligatoire : `[TAG] - Description concise` (ou `[TAG1,TAG2] - Description concise` en cas d'actions combinées).

| Tag | Usage | Exemple |
| :--- | :--- | :--- |
| `[ADD]` | Ajout d'un fichier, d'une section ou d'une fonctionnalité | `[ADD] - Creation README.md` |
| `[UPD]` | Mise à jour, amélioration ou mise en page | `[UPD] - Maj compte rendu client 2` |
| `[FIX]` | Correction d'un bug, d'une erreur ou d'une incohérence | `[FIX] - Correction validation formulaire` |

## 2. Documentation & Qualité

- Rédiger la documentation en **français** au format **GitHub Flavored Markdown (GFM)** en conservant la structure des fichiers du dossier `docs/` (titre, alerte `[!NOTE]`, sommaire, tableaux clairs).
- Maintenir la cohérence entre le code et les documents dans [docs/](./docs/).

## 3. Contraintes métier à respecter

- **Accès client sans compte :** uniquement `nom`, `prénom` et `téléphone` lors de la commande.
- **Paiement :** en espèces uniquement au retrait *(aucun paiement en ligne)*.
- **Coût :** solution sans abonnement et sans frais récurrents.
- **Suivi des commandes :** consultation en temps réel sur la page « Commandes du jour » de l'application web *(aucun système de notifications ni WhatsApp)*.
