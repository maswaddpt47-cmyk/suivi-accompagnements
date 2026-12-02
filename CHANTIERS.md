# CHANTIERS — état courant de suivi-accompagnements

État au **02/12/2026** (Paris), `main` : socle (PR #1) et correctif de
restauration JSON (PR #2, `d55ccef`) mergés.

AGORA installée le 02/12/2026 ; test d'auto-suffisance : pas encore passé.
Chaque décision à trancher est candidate à un bloc.

## Reste à faire (ordre recommandé)
1. AG-001 livré (`a1e478b`) puis amendé par Codex le 02/12/2026 : constat 2
   (une question par ligne ambiguë, repère date/collègue/outil) corrigé ;
   constat 1 : option (a), les cartes portent sur toutes les saisies, `CLAUDE.md`
   corrigé. À trancher par l'utilisateur : clôture d'AG-001. Clé de doublon sans
   `service`/`site`/`id` : bloc distinct ensuite.
2. Tests des calculs de stats (total, taux, barres) : non couverts.
   `fixDate` accepte des dates impossibles (`31/02/2026`, `2026-13-45`) : défaut
   démontré, correctif à faire (import seulement, pas de changement de format).
3. Ajouter le projet au tableau « Projets consommateurs » de MD-LIB (accord requis).

## Acquis vérifiés
- Échappement relu le 02/12/2026 : import CSV sûr ; restauration JSON était
  exploitable (date/durée/statut/id non contrôlés), corrigée. Preuve
  navigateur : JSON piégé fictif, `window.PWNED` = 1 avant, absent après ;
  l'enregistrement valide est conservé, 2 invalides ignorés et signalés.
  Tests : `tests/test.js` (19 tests, base verte). Mutations du 02/12/2026 : code B
  14 rejetées sur 15 (survivant équivalent : `a+null` = `a`), correctif ligne par
  ligne 5 sur 5 après ajout d'un test ; l'ancienne version échoue au nouveau test. Non couvert : calcul du taux de résolution et des barres.

## Invariants
- Données en `localStorage` (`accompagnements_v1`) : sauvegarde = export JSON/CSV.
- Aucune donnée réelle dans le dépôt.
## Pistes
Aucune proposée.
