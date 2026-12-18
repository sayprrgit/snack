# Cahier de recette — Ti Payet Food

> [!NOTE]
> Cahier de recette Ti Payet Food. Il reprend le format d’un cas de test par critère d’acceptation : **ID, US liée, étapes, résultat attendu, obtenu et statut**. Les fonctions initialement prévues et l’état actuellement déployé sont distingués.

> [!NOTE]
> État courant : les deux sites publics permettent uniquement de consulter le menu et les fiches repas. Panier, formulaires et création de commandes sont désactivés. `POST /api/orders` doit répondre `410` avant de lire ou enregistrer le contenu transmis. Les résultats renseignés correspondent à la campagne du 17 décembre 2026, avant cette désactivation. Les cas R-09 à R-22, R-41 à R-49 décrivent le besoin initial et sont marqués **Non applicable** tant que la prise de commande reste désactivée. Les cas R-61 et R-62 vérifient l’état courant et restent à exécuter.

**Version :** 1.2 · **Rédigé le :** 18 décembre 2026 · **Environnement de recette :** [démo Ti Payet Food](https://snack-ti-payet-demo.snack-ti-payet.workers.dev)

**Tableau Excel de suivi :** [Télécharger le classeur de recette](../outputs/51527c84-73a4-4fa9-b712-5c4ce9b3b367/cahier-de-recette-ti-payet.xlsx)

## Sommaire

- [1. Objet et périmètre](#1-objet-et-périmètre)
- [2. Environnements et prérequis](#2-environnements-et-prérequis)
- [3. Règles d’exécution](#3-règles-dexécution)
- [4. Cas de recette](#4-cas-de-recette)
  - [4.1 Accès et menu public](#41-accès-et-menu-public)
  - [4.2 Panier et commandes client](#42-panier-et-commandes-client)
  - [4.3 Accès gérant](#43-accès-gérant)
  - [4.4 Gestion du catalogue et du stock](#44-gestion-du-catalogue-et-du-stock)
  - [4.5 Commandes du jour](#45-commandes-du-jour)
  - [4.6 Sécurité et données personnelles](#46-sécurité-et-données-personnelles)
- [4.7 Affichage, accessibilité et compatibilité](#47-affichage-accessibilité-et-compatibilité)
- [4.8 Version publique en lecture seule](#48-version-publique-en-lecture-seule)
- [5. Points de vigilance avant réactivation des commandes](#5-points-de-vigilance-avant-réactivation-des-commandes)
- [6. Fonctions hors périmètre](#6-fonctions-hors-périmètre)
- [7. Journal des anomalies](#7-journal-des-anomalies)
- [8. Décision de recette](#8-décision-de-recette)

---

## 1. Objet et périmètre

Ce document permet au gérant et au responsable du projet de vérifier les fonctions déployées et de conserver les critères initiaux décrits dans les [spécifications fonctionnelles](./04-specs-fonctionnelles.md). Les tests de commande sont suspendus ; la version actuelle expose uniquement le menu public et les fonctions d’administration protégées.

| Parcours | Fonctions couvertes |
| :--- | :--- |
| **Client, sans compte** | Consulter les plats du jour, les détails et les allergènes. Le panier et les coordonnées ne sont pas demandés. |
| **Gérant, authentifié** | Consulter l’historique éventuel des commandes et gérer les fiches repas, le menu et la disponibilité des plats. |
| **Technique et sécurité** | API du menu en lecture seule, refus HTTP `410` de création de commandes, contrôle Cloudflare Access pour l’administration et affichage mobile et bureau. |

Les horaires de commande et de retrait figurant dans les tests historiques ne s’appliquent pas à la version actuelle, qui n’accepte pas de commandes.

## 2. Environnements et prérequis

### Environnements

| Environnement | Usage recommandé | Précaution |
| :--- | :--- | :--- |
| **Local** | Vérifier les écrans publics, le catalogue et les fonctions d’administration avec la base locale. | L’espace gérant local contourne Cloudflare Access ; il ne valide pas l’authentification déployée. |
| **Production** | Site public : [snack-ti-payet.snack-ti-payet.workers.dev](https://snack-ti-payet.snack-ti-payet.workers.dev). | Les commandes et écritures client sont désactivées. Ne pas modifier les données de l’environnement principal pendant la recette. |
| **Démo / recette isolée** | Worker : [snack-ti-payet-demo.snack-ti-payet.workers.dev](https://snack-ti-payet-demo.snack-ti-payet.workers.dev). Base D1 dédiée : `ti-payet-demo-db`. | Les commandes sont désactivées ; les données fictives de menu sont isolées de l’environnement principal. L’accès gérant est protégé par Cloudflare Access. |

Pour préparer le développement local :

```powershell
npm install
npm run db:local
npm run db:seed:local
npm run dev
```

Le seed local est réservé à la base locale. Pour initialiser les plats fictifs de l’environnement démo, utiliser `npm run db:seed:demo`. **Ne jamais appliquer le seed à la base de production.** Les contrôles d’authentification se font avec une session de test autorisée et, si possible, une identité non autorisée.

### Données nécessaires

Préparer dans l’environnement de recette, sans données personnelles réelles :

- un plat visible et disponible, avec prix, description, allergènes et photo ;
- un plat visible mais épuisé ;
- un plat du catalogue non publié au menu ;
- une image JPG, PNG ou WebP valide de moins de `1,5 Mo`, une image trop volumineuse et un fichier dont l’extension ne correspond pas au contenu ;
- un compte ou une adresse autorisée pour le gérant, ainsi qu’une adresse non autorisée ;
- une requête HTTP `POST /api/orders` de recette avec un corps fictif, qui doit être refusée sans écriture.

Les horaires des commandes ne sont à tester que si cette fonction est réactivée.

## 3. Règles d’exécution

1. Exécuter chaque cas dans l’ordre indiqué et conserver une capture ou une référence d’anomalie lorsqu’un résultat diffère.
2. Renseigner **Obtenu** avec le résultat réellement observé ; ne pas recopier le résultat attendu.
3. La version actuelle ne doit demander ni enregistrer de coordonnées client. Pour R-62, utiliser uniquement les valeurs fictives indiquées dans le script de recette.
4. Les cas historiques R-09 à R-22, R-48 et R-49 ne doivent pas être exécutés tant que la prise de commande reste désactivée.
5. Un cas d’authentification exécuté en local ne valide pas Cloudflare Access.

| Campagne | Valeur |
| :--- | :--- |
| Date d’exécution | 17 décembre 2026 |
| Environnement et URL | Démo isolée — `https://snack-ti-payet-demo.snack-ti-payet.workers.dev` |
| Navigateur / appareil | Chrome via navigateur de test ; vérifications HTTP/API depuis le poste de développement |
| Testeur | Codex — campagne automatisée et vérification visuelle du menu public |

| Statut | Signification |
| :--- | :--- |
| **À tester** | Aucun résultat de recette n’a encore été consigné. |
| **Conforme** | Le résultat observé correspond au résultat attendu. |
| **Partiel** | Le résultat observé ne couvre qu’une partie du cas ou des vérifications restent à effectuer. |
| **Non conforme** | Le résultat observé contredit le résultat attendu. |
| **Bloqué** | Le cas ne peut pas être exécuté à cause d’un prérequis ou d’un défaut. |
| **Non applicable** | Le cas ne concerne pas la version ou l’environnement évalué ; justifier ce statut. |

La campagne historique du 17 décembre couvre des contrôles HTTP/API et une vérification visuelle du menu public. Le script avait réussi ses **6 contrôles sur 6** avant les changements de version 1.2. Elle avait consigné **18 résultats** : 4 conformes, 11 partiels, 1 non conforme et 2 bloqués. Dans ce cahier de **64 cas**, **23 sont non applicables** à la version actuelle ; les **41 cas applicables** devront être vérifiés à la recette finale, y compris les résultats historiques. Les vérifications actuelles R-61 et R-62 n’ont pas été exécutées. Aucune commande valide n’est acceptée dans la version actuelle.

## 4. Cas de recette

### 4.1 Accès et menu public

| ID | US liée | Étapes | Résultat attendu | Obtenu | Statut |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **R-01** | US-01 | Ouvrir l’URL publique ou scanner le QR code depuis un téléphone. | Le site s’ouvre dans le navigateur, sans installation ni création de compte. | Page d’accueil de la démo chargée en HTTP `200` et menu public affiché dans le navigateur de test. Scan du QR code sur téléphone non vérifié. | **Partiel** |
| **R-02** | US-01, US-02 | Préparer plusieurs plats : certains publiés, un non publié. Ouvrir ou recharger le menu public. | Seuls les plats activés pour le menu du jour sont présentés ; chaque plat publié affiche ses informations disponibles. | API et menu public présentent les 3 plats fictifs publiés de la démo. Aucun plat non publié n’est présent dans le jeu de recette ; ce filtre n’est donc pas vérifié. | **Partiel** |
| **R-03** | US-03 | Ouvrir les détails d’un plat avec photo, description, prix et allergènes renseignés. | La fiche affiche le nom, la photo, la description, le prix en euros et les allergènes de ce plat. | Les 3 fiches de menu et leurs informations sont retournées par l’API ; l’image du Cari poulet répond en HTTP `200`. L’ouverture de la vue détaillée n’a pas été vérifiée. | **Partiel** |
| **R-04** | US-03 | Ouvrir la fiche d’un plat dont le champ allergènes est vide. | Une indication signale que la composition doit être confirmée auprès du snack ; aucune liste d’allergènes n’est inventée. | Bloqué : aucun plat de démonstration avec champ allergènes vide n’est disponible. | **Bloqué** |
| **R-05** | US-02, US-09 | Ouvrir le menu avec un plat publié mais marqué épuisé. | Le plat reste visible avec un état « Épuisé » ou « Indisponible ». Le site public ne présente aucun contrôle de commande. | Le 17/12, « Cari cabri » était affiché comme épuisé ; un bouton d’ajout était encore présent sur cette version. | **Partiel** |
| **R-06** | US-01, US-02 | Ouvrir le menu lorsque aucun plat n’est publié. | Un état vide compréhensible s’affiche ; aucun ajout au panier n’est possible. | Bloqué : la démo contient 3 plats publiés ; le scénario sans plat exige un jeu de données distinct. | **Bloqué** |
| **R-07** | US-02, US-09 | Laisser la page client ouverte. Depuis le compte gérant, marquer un plat épuisé puis observer la page client pendant 5 secondes sans la recharger. | Le statut devient indisponible en moins de 5 secondes, conformément au critère d’acceptation. | Non conforme à l’inspection du code : le menu client est chargé à l’ouverture, sans rafraîchissement périodique. Il faut recharger la page pour voir un changement de disponibilité. | **Non conforme** |
| **R-08** | US-02, US-09 | Après avoir changé la disponibilité, recharger le menu public et ouvrir la fiche du plat épuisé. | Le menu et la fiche présentent la disponibilité courante ; aucun contrôle de commande n’est proposé. | — | **À tester** |

### 4.2 Panier et commandes client initialement prévues

Ces cas décrivent le périmètre initial. Ils ne sont pas applicables à la version déployée tant que panier et commandes restent désactivés.

| ID | US liée | Étapes | Résultat attendu | Obtenu | Statut |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **R-09** | US-04 | À `9 h`, composer un panier et valider une commande de service midi. | La commande est acceptée ; le service est « midi » et le retrait annoncé est `12 h–14 h`. | — | **Non applicable** |
| **R-10** | US-04 | À `16 h`, composer un panier et valider une commande de service soir. | La commande est acceptée ; le service est « soir » et le retrait annoncé est `16 h–21 h`. | — | **Non applicable** |
| **R-11** | US-04 | Vérifier les limites aux horaires serveur : `8 h 59`, `9 h`, `10 h 59`, `11 h`, `15 h 59`, `16 h`, `18 h 59` et `19 h`. | Acceptation à `9 h`, `10 h 59`, `16 h` et `18 h 59`. Refus à `8 h 59`, `11 h`, `15 h 59` et `19 h`. | — | **Non applicable** |
| **R-12** | US-04 | En dehors des deux créneaux, ouvrir le menu puis le panier. | Les horaires de commande fermée sont visibles et le bouton de validation est désactivé ; l’API refuse également une tentative directe. | Le menu public indique que le service est fermé ; une tentative API de commande valide hors créneau retourne `409`. L’état du bouton dans le panier n’a pas été vérifié. | **Non applicable** |
| **R-13** | US-04 | Ajouter deux plats avec plusieurs portions. Vérifier les lignes, modifier les quantités, puis retirer entièrement un plat. | Les quantités, sous-totaux et total sont recalculés correctement ; une quantité ramenée à zéro retire le plat du panier. | — | **Non applicable** |
| **R-14** | US-04 | Ajouter plusieurs portions d’un plat jusqu’à `10`, puis tenter d’en ajouter une de plus. | La quantité ne dépasse jamais `10` par plat ; la validation serveur refuse aussi une quantité invalide ou supérieure à la limite. | La validation serveur rejette une quantité de `11` avec HTTP `400`. La limite dans l’interface n’a pas été testée. | **Non applicable** |
| **R-15** | US-04, US-05 | Tenter de valider avec le prénom, le nom, puis le téléphone manquant, un champ à la fois. | Le navigateur empêche la soumission et signale les champs obligatoires. Aucun enregistrement n’est créé. | — | **Non applicable** |
| **R-16** | US-05 | Envoyer une commande avec un téléphone contenant moins de 8 ou plus de 15 chiffres (via l’interface et, si besoin, l’API de recette). | Le serveur rejette le numéro invalide avec un message compréhensible ; aucune commande n’est créée. | Un numéro invalide envoyé à l’API est rejeté avec HTTP `400`. Le message affiché dans le formulaire n’a pas été vérifié. | **Non applicable** |
| **R-17** | US-05 | Valider un panier valide avec coordonnées fictives dans un créneau ouvert. | Une confirmation indique que la commande a été transmise, récapitule les plats et le total serveur, le service et le retrait. | — | **Non applicable** |
| **R-18** | US-05, RG-05 | Examiner le formulaire, le panier et la confirmation de la commande valide. | Le paiement est annoncé en espèces au retrait ; aucun champ ou parcours de paiement en ligne n’est présenté. | Le menu public annonce un paiement en espèces au retrait. Le formulaire de commande et sa confirmation n’ont pas été parcourus. | **Non applicable** |
| **R-19** | US-05, US-06 | Après validation, examiner la confirmation et les liens accessibles au client. | Aucun compte, code de suivi, page de suivi ni statut interne de préparation n’est exposé au client. | — | **Non applicable** |
| **R-20** | US-04, US-09 | Ajouter un plat au panier, puis le marquer indisponible depuis le gérant avant de valider. | La validation serveur est refusée ; le client reçoit un message clair et le menu peut être rechargé. Aucun ordre incomplet n’est conservé. | — | **Non applicable** |
| **R-21** | US-04 | Envoyer une requête de commande dont le service déclaré ne correspond pas au créneau serveur, ou tenter de commander hors créneau. | L’API refuse la demande avec un conflit de commande fermée ; aucun enregistrement n’est créé. | Tentative API avec données fictives alors que le service était fermé : HTTP `409`. D1 reste à 0 commande et 0 ligne de commande. | **Non applicable** |
| **R-22** | US-05 | Comparer le total présenté avant validation au total retourné par le serveur pour les mêmes plats et quantités. | Le montant de confirmation est recalculé avec les prix présents en base ; le client ne peut pas imposer son propre prix. | — | **Non applicable** |

### 4.3 Accès gérant

| ID | US liée | Étapes | Résultat attendu | Obtenu | Statut |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **R-23** | US-07 | Ouvrir `/admin` sans authentification, puis s'authentifier avec Google autorisé. | Cloudflare Access demande une authentification ; après connexion, commandes et catalogue sont accessibles au gérant. | Sans session, `/admin` redirige vers Cloudflare Access (HTTP `302`). Le gérant confirme qu’il peut se connecter via Google ; l’accès aux commandes et au catalogue après connexion n’a pas été observé dans cette campagne. | **Partiel** |
| **R-24** | US-07, RG-07 | Se connecter avec l’adresse gérant autorisée, puis ouvrir `/admin` et `/admin/menu`. | Le gérant autorisé accède à la liste des commandes et à la gestion du menu après authentification. | — | **À tester** |
| **R-25** | US-07, RG-07 | Tenter de se connecter avec une adresse différente de l’adresse gérant autorisée. | L’utilisateur non autorisé est refusé ; les pages et données de gestion restent inaccessibles. | — | **À tester** |
| **R-26** | US-07, RG-07 | Appeler sans session une route API gérant, par exemple `GET /api/admin/dishes`. | La requête est refusée et aucune donnée privée n’est renvoyée. | Sans session, `/api/admin/dishes` et `/api/admin/orders` redirigent vers Cloudflare Access (HTTP `302`) ; aucune donnée privée n’est retournée. | **Conforme** |
| **R-27** | US-07, RG-07 | Dans un environnement de recette, présenter un jeton expiré, altéré, signé par une autre équipe ou avec un mauvais AUD ; tester aussi une identité non autorisée. | Le Worker refuse chaque requête ; les fiches et commandes ne sont jamais renvoyées ni modifiées. | — | **À tester** |
| **R-28** | US-07 | Après authentification, passer de « Commandes » à « Menu », puis revenir à « Commandes ». | Les deux sections sont accessibles et la navigation ne provoque pas de perte de session. | — | **À tester** |

### 4.4 Gestion du catalogue et du stock

| ID | US liée | Étapes | Résultat attendu | Obtenu | Statut |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **R-29** | US-08 | Ouvrir « Menu » alors que le catalogue est vide. | L’état vide indique qu’aucun plat n’est encore enregistré et invite le gérant à en ajouter. | — | **À tester** |
| **R-30** | US-08 | Créer une fiche valide : nom, prix, description, allergènes, option « visible au menu » et disponibilité. Enregistrer puis recharger. | La fiche est créée et persiste dans le catalogue. Si elle est publiée, elle apparaît au menu public. | — | **À tester** |
| **R-30a** | US-08, RG-03 | Tenter de publier une fiche sans photo, description ou information explicite sur les allergènes. | La publication est bloquée ou le gérant est guidé pour compléter les informations requises avant de publier le plat. | — | **À tester** |
| **R-31** | US-08 | Créer une fiche avec nom vide, nom de moins de 2 caractères ou de plus de 80 caractères. | La saisie invalide est bloquée côté interface ou rejetée par le serveur ; aucune fiche invalide n’est créée. | — | **À tester** |
| **R-32** | US-08 | Saisir un prix inférieur à `0,01 €`, supérieur à `1 000 €`, non numérique ou avec des décimales. | Les montants valides sont enregistrés en centimes ; les montants invalides sont refusés et affichent un message. | — | **À tester** |
| **R-33** | US-08 | Saisir une description ou une liste d’allergènes dépassant 300 caractères. | La limite est appliquée ; la requête invalide ne modifie pas la fiche. | — | **À tester** |
| **R-34** | US-08 | Modifier un plat existant : nom, prix, description et allergènes, sans sélectionner de nouvelle photo. Enregistrer puis recharger. | Les champs modifiés persistent ; une photo déjà enregistrée est conservée si aucune nouvelle photo n’est fournie. | — | **À tester** |
| **R-35** | US-08 | Ajouter successivement une image JPG, PNG puis WebP valide, de moins de `1,5 Mo`. Ouvrir l’image côté client. | Chaque format accepté s’affiche avec le bon type de contenu et sans erreur. | — | **À tester** |
| **R-36** | US-08 | Envoyer une image vide, de plus de `1,5 Mo`, d’un format non accepté ou dont le contenu ne correspond pas au type déclaré. | Le serveur rejette l’image (`413` pour taille ou contenu vide, `415` pour type ou signature incohérente). La fiche reste utilisable. | — | **À tester** |
| **R-37** | US-08, US-09 | Décocher « Menu du jour » pour un plat, puis recharger le menu public. | Le plat reste dans le catalogue gérant mais n’apparaît plus sur le menu client. | — | **À tester** |
| **R-38** | US-09 | Décocher « Disponible » pour un plat encore au menu. Recharger la page publique et ouvrir sa fiche. | Le plat reste visible comme épuisé/indisponible et ne peut pas être ajouté ni commandé. | — | **À tester** |
| **R-39** | US-08 | Supprimer une fiche et confirmer la boîte de dialogue ; recommencer puis annuler. | La confirmation supprime la fiche du catalogue et du menu ; l’annulation ne supprime rien. Les lignes historiques des commandes conservent le nom et le prix déjà enregistrés. | — | **À tester** |

### 4.5 Commandes du jour

| ID | US liée | Étapes | Résultat attendu | Obtenu | Statut |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **R-40** | US-10 | Ouvrir « Commandes » lorsqu’aucune commande n’existe pour la date de service courante. | Un état vide indique qu’aucune commande n’est disponible. | Contrôle D1 en lecture seule : 0 commande et 0 ligne dans la base démo. L’état vide de l’interface gérant n’a pas été vérifié. | **Partiel** |
| **R-41** | US-10 | Sur un environnement de recette, créer une commande client pendant un créneau ouvert tandis que la page gérant est ouverte. | La nouvelle commande apparaît automatiquement au plus tard dans les 5 secondes, avec service, heure, prénom, nom, téléphone, lignes et total. | — | **Non applicable** |
| **R-42** | US-10, RG-05 | Vérifier une commande dans la liste gérant et utiliser le lien téléphonique du numéro. | Le montant à régler est indiqué en espèces ; le numéro ouvre l’action d’appel du téléphone. | — | **Non applicable** |
| **R-43** | US-10 | Créer une commande de test la veille ou avec une date de recette différente, puis ouvrir la liste du jour. | Seules les commandes de la date métier courante de La Réunion apparaissent, des plus récentes aux plus anciennes. | — | **Non applicable** |
| **R-44** | US-11 | Sur une commande « Reçue », cliquer « En préparation », puis « Commande prête », puis « Marquer retirée ». | Les états évoluent dans l’ordre `Reçue → En préparation → Prête → Retirée` et restent cohérents après rechargement. | — | **Non applicable** |
| **R-45** | US-11 | Dans une requête de recette, tenter de sauter un statut, fournir une valeur inconnue ou modifier une commande qui n’est plus du jour. | Le serveur rejette la transition invalide ou obsolète ; le statut enregistré n’est pas corrompu. | — | **Non applicable** |
| **R-46** | US-10 | Laisser la liste des commandes ouverte pendant l’arrivée d’une commande. Vérifier l’interface et les réglages du téléphone. | L’actualisation se fait automatiquement toutes les 5 secondes, sans alerte sonore, notification push ni envoi WhatsApp. | — | **Non applicable** |
| **R-47** | US-10, US-11 | Comparer les commandes reçues aux fiches de commande affichées, y compris une commande avec plusieurs plats. | Chaque commande apparaît une seule fois ; les quantités, prix unitaires et total correspondent aux lignes enregistrées. | — | **Non applicable** |

### 4.6 Sécurité et données personnelles

| ID | US liée | Étapes | Résultat attendu | Obtenu | Statut |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **R-48** | US-05, RG-06 | Examiner le formulaire et les données de commande créées. | Seuls prénom, nom et téléphone sont demandés au client ; aucun compte ni donnée de paiement n’est créé. | — | **Non applicable** |
| **R-49** | US-05, RG-06 | Examiner panier et confirmation après commande. | Le client voit l’information de confidentialité et le délai affiché de 30 jours ; aucun statut gérant ni lien privé n’est montré. | — | **Non applicable** |
| **R-50** | RG-06 | Dans une base isolée, insérer une commande artificielle de plus de 30 jours, déclencher le traitement planifié, puis vérifier commandes et lignes. | Les commandes expirées et leurs lignes sont supprimées ; les commandes récentes restent présentes. Ne pas déclencher ce cas en production. | — | **À tester** |
| **R-51** | US-04 | Soumettre une écriture depuis une origine différente de celle du site, puis sans en-tête `Origin`. | Le serveur refuse la requête avec `403` ; aucune commande ou modification n’est enregistrée. | Une origine incorrecte est rejetée avec HTTP `403`. Le cas sans en-tête `Origin` n’a pas été vérifié. | **Partiel** |
| **R-52** | US-04, US-08 | Envoyer un mauvais type de contenu, un JSON invalide ou un corps dépassant la limite prévue à une route d’écriture. | La requête est rejetée avec une erreur contrôlée (`400`, `413` ou `415`) ; aucune donnée partielle n’est créée. | Sur la démo : type de contenu incorrect `415`, JSON mal formé `400`, corps trop volumineux `413`. Aucun enregistrement de commande n’a été créé. | **Conforme** |
| **R-53** | US-08 | Dans un champ de texte de recette, saisir une chaîne contenant du HTML ou du SQL (`<script>…</script>`, apostrophes, etc.), enregistrer puis afficher la fiche. | Le texte est traité comme une donnée ; aucun script ne s’exécute et aucune requête de données n’est altérée. | — | **À tester** |
| **R-54** | US-07, RG-07 | Vérifier que les routes `GET`, `POST`, `PATCH` et `DELETE` d’administration sont protégées, pas uniquement la page HTML `/admin`. | Une session absente ou non autorisée ne peut lire ni modifier les plats et commandes par appel direct à l’API. | Les routes de lecture des plats et commandes gérant redirigent sans session vers Access (HTTP `302`). Les méthodes d’écriture n’ont pas été testées. | **Partiel** |

### 4.7 Affichage, accessibilité et compatibilité

| ID | US liée | Étapes | Résultat attendu | Obtenu | Statut |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **R-55** | US-01, US-07 | Tester menu, fiche plat et interface gérant en largeur mobile `320`, `360` et `390 px`. | Pas de défilement horizontal involontaire ; texte, images et boutons restent lisibles et utilisables au toucher. | — | **À tester** |
| **R-56** | US-01, US-07 | Tester les mêmes parcours sur bureau `1366 × 768` et `1920 × 1080` (format 16:9). | Le contenu reste centré, les colonnes s’adaptent et aucun élément important n’est masqué ou superposé. | — | **À tester** |
| **R-56a** | US-01, US-03, US-07 | Comparer menu, fiche plat et interface gérant aux écrans et tokens de la [charte graphique](./08-charte-graphique.md). | Palette, typographie, boutons, cartes, états et espacements correspondent au design final retenu sur mobile et bureau. | — | **À tester** |
| **R-57** | US-01, US-07 | Parcourir les fonctions au clavier : Tab, Maj+Tab, Entrée et Espace. | Les éléments interactifs sont atteignables dans un ordre logique et le focus reste visible. | — | **À tester** |
| **R-58** | US-03, US-05, US-08 | Vérifier le nom accessible des boutons, les libellés de champs, les textes d’erreur et le texte alternatif des photos. | Chaque action et chaque champ ont un libellé compréhensible ; les messages de confirmation et d’erreur sont perceptibles sans dépendre uniquement de la couleur. | — | **À tester** |
| **R-59** | US-01, US-07 | Réaliser les parcours publics et gérant sur Chrome Android, Safari iOS et un navigateur bureau (Chrome, Firefox ou Edge). | Menu, fiche plat et administration s’affichent sans erreur bloquante dans les navigateurs retenus. | — | **À tester** |
| **R-60** | US-01, US-08 | Simuler l’indisponibilité réseau ou une réponse API en erreur pendant le chargement du menu et l’enregistrement d’une fiche. | Un message compréhensible s’affiche ; aucune donnée invalide ni fausse confirmation n’est présentée. | — | **À tester** |

### 4.8 Version publique en lecture seule

| ID | US liée | Étapes | Résultat attendu | Obtenu | Statut |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **R-61** | US-01, US-03 | Parcourir le menu et plusieurs fiches plat sur les deux environnements publics. Rechercher un panier, un bouton d’ajout et un formulaire demandant des coordonnées. | Le visiteur peut consulter les plats et leurs détails ; aucun panier, formulaire de commande ou champ de coordonnées client n’est affiché. | — | **À tester** |
| **R-62** | US-04, US-05, RG-06 | Envoyer une requête `POST /api/orders` avec des coordonnées et un panier de recette fictifs ; vérifier la réponse et rechercher tout nouvel enregistrement dans la base isolée. | L’API renvoie HTTP `410` avec une erreur contrôlée avant de lire ou enregistrer le corps ; aucune nouvelle commande ni coordonnée n’est créée. | — | **À tester** |

## 5. Points de vigilance avant réactivation des commandes

Ces points concernent la réactivation future des commandes et ne doivent pas être présentés comme des fonctions disponibles dans la version actuelle :

- **Fiche complète :** RG-03 demande nom, prix, photo, description et allergènes explicites. Le formulaire rend obligatoires le nom et le prix, mais pas la photo, la description ou les allergènes ; exécuter R-30a et corriger ou faire valider l’écart avant de publier le menu.
- **Mise à jour du menu côté client — anomalie R-07 :** le menu est chargé à l’ouverture et ne se rafraîchit pas périodiquement. Recharger la page permet d’obtenir le menu courant ; le critère initial de mise à jour sous 5 secondes n’est pas satisfait.
- **Anti-abus :** si les commandes sont réactivées, prévoir une protection contre les soumissions abusives avant d’ouvrir cette fonction.
- **Environnement de recette :** la démo dispose d’un Worker et d’une base D1 isolés de l’environnement principal. Utiliser la base isolée pour tout futur essai persistant.
- **Authentification complète :** les pages et API gérant redirigent sans session vers Cloudflare Access (`302`). Le gérant confirme la connexion Google. L’accès authentifié aux commandes et au catalogue, ainsi que le refus d’une identité non autorisée, restent à vérifier dans une session gérant.
- **Données métier :** les menus en ligne utilisent des fiches de démonstration ; ne saisir aucune coordonnée client réelle dans les deux environnements.
- **Conservation des données :** la durée de 30 jours concerne les éventuelles anciennes commandes ; la purge planifiée reste à vérifier à la recette finale.
- **Résilience :** définir une procédure de secours avant toute réactivation des commandes.
- **Hébergement gratuit :** surveiller les quotas Cloudflare ; le plan gratuit peut refuser des requêtes une fois les limites atteintes.

## 6. Fonctions hors périmètre

Ne pas considérer comme anomalies du MVP l’absence des fonctions écartées dans les spécifications :

- compte client et connexion client ;
- paiement par carte ou autre paiement en ligne ;
- livraison ;
- suivi de commande côté client, code ou lien de suivi ;
- notifications push, SMS, son ou WhatsApp ;
- gestion multi-établissements, statistiques de ventes ou liste noire des numéros ;
- statut « non retirée » tant que cette évolution n’est pas spécifiée.

## 7. Journal des anomalies

Créer une ligne par anomalie constatée. Joindre une capture ou une vidéo si elle aide à reproduire le problème, sans données réelles de client.

| ID anomalie | Cas de test | Description / étapes de reproduction | Gravité | Responsable | Statut | Référence de correction |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **A-01** | R-07 | Le menu public est chargé à l’ouverture, sans actualisation périodique. Un changement de disponibilité fait dans l’administration n’apparaît donc pas au client avant rechargement de la page. | Mineure — rechargement manuel possible. | À désigner | Ouverte | À corriger ou à faire accepter explicitement |

Gravité proposée : **Bloquante** (commande ou accès privé compromis), **Majeure** (fonction MVP inutilisable), **Mineure** (contournement possible), **Cosmétique** (présentation sans perte de fonction).

## 8. Décision de recette

La recette est acceptée lorsque :

- tous les cas **Must** applicables sont conformes ;
- aucune anomalie bloquante ou majeure ne reste ouverte ;
- les scénarios d’accès gérant autorisé et non autorisé sont validés ;
- une commande complète est validée en environnement isolé, visible par le gérant et suivie jusqu’au statut « Retirée » ;
- les contenus et commandes restent fictifs dans ce projet scolaire ; une éventuelle transformation en vrai service exigera des données métier, un responsable identifié et une information de confidentialité validés ;
- les points de vigilance de la section 5 ont une décision et un responsable.

| Rôle | Nom | Décision | Date | Signature / référence |
| :--- | :--- | :--- | :--- | :--- |
| Responsable du projet |  | Acceptée / Refusée / Avec réserves |  |  |
| Gérant du snack |  | Acceptée / Refusée / Avec réserves |  |  |

**État après la campagne du 17 décembre 2026 :** recette **non acceptée à ce stade**. Une anomalie R-07 reste ouverte ; les parcours complets de commande en créneau ouvert, d’administration authentifiée et de suivi gérant n’ont pas encore été exécutés.

### Références

- [Spécifications fonctionnelles](./04-specs-fonctionnelles.md) — user stories, règles de gestion et critères d’acceptation.
- [Spécifications techniques](./05-specs-techniques.md) — architecture, base de données et sécurité.
- [Charte graphique](./08-charte-graphique.md) et [maquettes](./06-maquette.md) — contrôle visuel.
- [Guide de déploiement](./09-deploiement.md) — configuration Cloudflare, base distante et commandes.
