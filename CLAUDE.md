# Règles de travail — suivi-accompagnements

**Reprise de session : lire [`CHANTIERS.md`](CHANTIERS.md).**

Règles communes de collaboration : MD-LIB/collaboration.md, chargé
automatiquement par MD-LIB/CLAUDE.md (04/11/2026). Ici, seulement ce qui est
propre au projet. Si MD-LIB n'est pas attaché, lire `collaboration.md` dans
`maswaddpt47-cmyk/MD-LIB`.

## Projet

Page unique `index.html` (JS sans dépendance), données en `localStorage`,
`liens.json` partagé. Projet professionnel (CD47) : la charte IA et la règle 59
s'appliquent. Les données contiennent des noms, téléphones et mails d'agents.

- Jamais de donnée réelle dans le dépôt, un test, un exemple ou un message de
  commit ; valeurs fictives (« DU TEST Alice », règle 82).
- Le code reste simple, compatible hébergement mutualisé : pas de build, pas de
  dépendance sans accord.
- Tout `innerHTML` alimenté par une donnée (saisie, import CSV/JSON) passe par
  `esc()`.
- Format de stockage (`accompagnements_v1`) et colonnes CSV : toute modification
  est soumise avant le code (migration) ; voir « AGORA ».

## Git

Publication directe sur `main` (« Main toujours », `git-workflow.md` §3 de MD-LIB). `git fetch` puis `git merge --ff-only`. Aucune
CI configurée. Tests : `node tests/test.js` (sans dépendance ; le parcours navigateur
tourne si `playwright` est installé), à lancer avant chaque push.

## Dosage (exception validée le 03/12/2026, règles 14, 17, 55 et 58)

Outil léger : proportionner l'effort au risque.
- **Tests** : garder la suite existante verte ; au plus un test par correctif. Aucun
  test pour un simple rendu ou une option de formulaire.
- **Mutations** : pas par défaut ; seulement pour un calcul de chiffres ou un contrôle
  de sécurité (règles 55 et 81 inchangées dans ce périmètre).
- **Comptes rendus** : courts, quelques lignes : fait, vérifié, reste.

## Chiffres (règle 57, au 02/12/2026)

L'écran affiche des totaux et des barres. Définitions actuelles :
- **Unité** : un enregistrement = un accompagnement (pas une personne).
- **Population** : les cartes de statistiques et les barres d'outils portent sur **toutes**
  les saisies du navigateur, sauf le filtre **site** qui les restreint au site choisi
  (décision de l'utilisateur du 11/12/2026, une ligne « Chiffres du site » l'indique) ;
  les autres filtres (outil, résolu, recherche) ne visent que le tableau et
  l'export CSV (AG-001, 02/12/2026, option a). Le bloc « Par site » garde tous les sites. Un collègue accompagné deux fois
  compte deux fois. Pas de carte « collègues accompagnés » (retirée le 04/12/2026 à la
  demande de l'utilisateur : doublon de l'unité) ; aucun comptage de personnes distinctes.
- **Sites** : « Par site » = accompagnements et temps passé par valeur de `site`
  (texte saisi tel quel, casse et variantes d'écriture non fusionnées ; vide =
  « (non renseigné) »), sur toutes les saisies. Le filtre « site » vise le tableau, l'export CSV et
  les chiffres (cartes, barres d'outils) ; le tri (date, site, agent, intervenant) que le tableau ; l'export CSV suit
  le filtre mais garde l'ordre chronologique. Format de stockage et colonnes CSV inchangés
  (« Collègue » reste l'en-tête CSV ; seul le libellé à l'écran devient « Agent »).
- **Résolu** : quatre valeurs, Oui, En partie, En cours, Non (« En partie » ajouté le
  04/12/2026). Seul « Oui » compte dans la carte « résolus » ; « à suivre » = tout
  ce qui n'est pas « Oui » (donc En partie, En cours et Non). Une ancienne version de
  la page importerait « En partie » comme « En cours ».
- **Outils** : AG-003, option A (décision de l'utilisateur du 03/12/2026, codée avant
  la réponse de Codex à sa demande expresse ; relecture de livraison faite le 03/12/2026,
  amendement traité). `tool`
  reste une chaîne ; plusieurs outils sont joints par « + » (` + ` avec espaces) : libellés
  connus (casse ignorée) dans l'ordre de la liste, puis outils libres par ordre alphabétique,
  doublons retirés ; la clé de doublon compare cette forme normalisée. Les barres comptent chaque outil séparément :
  leur somme peut dépasser le nombre d'accompagnements (note affichée). Le filtre
  « Outil » retient les fiches qui contiennent l'outil. Anciennes fiches, CSV et JSON
  inchangés (valeur unique) ; une ancienne version de la page afficherait la chaîne jointe.
- **Durée** : AG-001, option B (tranché le 02/12/2026, codé le même jour). Vide ou
  illisible = inconnue (`null`, « — » à l'écran, cellule vide en CSV) ; un `0`
  saisi ou déjà enregistré reste `0`. « Temps passé » = somme des durées
  connues, affichée en **h et mn** dans la carte (09/12/2026 ; ex. 135 min = 2 h 15 mn), en hh:mm dans le tableau (04/12/2026), avec « (n sans durée) » ; si aucune n'est connue : « aucune durée
  renseignée ». Les anciens `0` restent ambigus (origine inconnue, aucune
  reconstruction). Une ancienne version de la page lirait `null` comme 0.
- **Date** : date civile `AAAA-MM-JJ`, prise sur l'heure locale du navigateur ; à l'import et à la restauration, une date impossible (31/02) est refusée.
- **Fusion d'exports** : doublon = même date, intervenant, collègue, outil,
  nature, durée (`null` ≠ `0`), résolu, suite, commentaire. Si une ligne ne
  diffère d'une fiche que par vide/`0`, l'import le signale et demande
  confirmation **ligne par ligne**, avec repère date/collègue/outil (Annuler = ignorer).
  Limite connue (AG-002, option A, 02/12/2026) : service et site ne font pas partie
  de la clé. Deux accompagnements distincts qui ne diffèrent que par là, ou deux
  réellement identiques le même jour, sont fusionnés (sous-comptage possible) ;
  réimporter une fiche dont seuls service/site ont été corrigés l'ignore. Rouvrir
  (nouveau bloc) si un doublon manqué ou un sous-comptage est constaté en usage réel.
- Aucune diffusion à des élus ou à la hiérarchie à ce jour. Avant la première
  (règle 33), audit par une IA d'un autre éditeur (`chiffres-diffuses.md`).

## AGORA

Installée le 02/12/2026 : [`AGORA.md`](AGORA.md) (non requis : MD-LIB pour répondre).
- Soumettre avant le code (exception validée le 03/12/2026) : changement de **format de
  stockage ou d'export** (`accompagnements_v1`, colonnes CSV), migration, suppression
  irréversible de données, et **publication de chiffres** à d'autres personnes.
- Ne pas soumettre : champ ou option de formulaire, texte, style, correctif localisé,
  calcul ou clé de doublon sans changement de format ; l'utilisateur tranche directement.
  Règle des blocs inchangée quand ils s'appliquent (une relecture de livraison, règle 58).
- Soumission d'office ; le travail indépendant continue ; un acte irréversible
  reste soumis avant le code. Pas de bloc pour l'installation elle-même.
- Auteur Claude → relecteur Codex ; auteur Codex → relecteur Claude. Jamais de
  réponse à son propre bloc. L'utilisateur fait le relais et tranche.
- « Pull » de contradiction : répondre seulement aux blocs destinés à
  l'assistant courant, dans `AGORA.md` uniquement. Une seule relecture de
  livraison, sans boucle systématique.
- Aucune donnée d'usager ou d'agent dans un bloc.
