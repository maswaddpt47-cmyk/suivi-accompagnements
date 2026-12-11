# CHANTIERS — état courant de suivi-accompagnements

État au **11/12/2026** (Paris), `main` : socle (PR #1) et correctif de
restauration JSON (PR #2, `d55ccef`) mergés.

AGORA installée le 02/12/2026 ; test d'auto-suffisance : pas encore passé.
Chaque décision à trancher est candidate à un bloc.

## Reste à faire (ordre recommandé)
1. Aucun bloc AGORA ouvert : AG-001, AG-002 (02/12/2026) et AG-003 (03/12/2026) clos.
2. (fait) Tests des cartes et barres : voir « Acquis vérifiés ».
3. Ligne ajoutée au tableau des projets de MD-LIB le 02/12/2026 (branche
   `ccr-1f096001-u3ihod`, PR en brouillon : à merger). Test d'auto-suffisance AGORA :
   pas encore passé. Règles 80 à 83 ajoutées à `AGENTS.md` le 02/12/2026.

## Acquis vérifiés
- Échappement relu le 02/12/2026 : import CSV sûr ; restauration JSON était
  exploitable (date/durée/statut/id non contrôlés), corrigée. Preuve
  navigateur : JSON piégé fictif, `window.PWNED` = 1 avant, absent après ;
  l'enregistrement valide est conservé, 2 invalides ignorés et signalés.
  Tests : `tests/test.js` (34 tests, base verte). Mutations du 02/12/2026 : code B
  14 rejetées sur 15 (survivant équivalent : `a+null` = `a`), correctif ligne par
  ligne 5 sur 5 après ajout d'un test ; l'ancienne version échoue au nouveau test.
  `fixDate` : calendrier validé (02/12/2026), 6 mutations rejetées sur 7, le survivant
  (contrôle du mois) est redondant avec ceux de l'année et du jour.
  Cartes et barres recomptées sur jeu fictif (5 / 4 / 2.3 h / 60 % / 2) ; 10 mutations
  rejetées sur 10. Multi-outils (03/12/2026) : 17 mutations rejetées sur 17 après
  ajout de deux tests (deux survivants initiaux) ; rendu mesuré à 390 et 1280 px, sans débordement.

## Décisions utilisateur
- 03/12/2026 : dosage allégé (tests, mutations, AGORA, comptes rendus), consigné dans
  `CLAUDE.md` section « Dosage » ; AGORA limité aux formats de stockage/export et aux chiffres diffusés.
- 03/12/2026 : case « Poste de travail / mots de passe » retirée du formulaire. Les fiches
  existantes gardent leur valeur ; à la modification elle apparaît sous « Autre ».

## Invariants
- Données en `localStorage` (`accompagnements_v1`) : sauvegarde = export JSON/CSV.
- Aucune donnée réelle dans le dépôt.
- 11/12/2026 : `escale.html` (renommée `CR_villereal.html` le même jour) et `questions_cap47.html` ajoutées ; n° d'échange commun aux phrases, demandes et réponses (colonnes CSV « Poste », « N° échange » unique par poste, « Nombre » pour les compteurs : regroupement de 2 postes) pour les escales Cap 47 (page séparée, clé
  `escale_cap47_v1`, aucune donnée nominative). Vérifiée en navigateur à 390 px
  (saisie fictive, injection neutralisée, pas de débordement). Format propre à cette
  page, `accompagnements_v1` inchangé : bloc AGORA à ouvrir seulement si l'utilisateur
  le demande.
- 11/12/2026 : logo CD47 blanc (extrait du brief Cap 47, version « Cœur du Sud-Ouest », `logo-cd47-blanc.png`) dans l'en-tête de `CR_villereal.html` et `questions_cap47.html`. À vérifier : la charte le prévoit « blanc sur fond noir », il est ici sur le sarcelle `#197D89`.
## Pistes
Aucune proposée.
