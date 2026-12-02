# CHANTIERS — état courant de suivi-accompagnements

État au **02/12/2026** (Paris), `main` : socle (PR #1) et correctif de
restauration JSON (PR #2, `d55ccef`) mergés.

AGORA installée le 02/12/2026 ; test d'auto-suffisance : pas encore passé.
Chaque décision à trancher est candidate à un bloc.

## Reste à faire (ordre recommandé)
1. Durée : AG-001 tranché le 02/12/2026, option B (A publiée puis révisée le
   même jour). À coder après validation de la règle de fusion (null vs `0` dans
   `keyOf`, rapprochement ambigu à confirmer) ; contrôles de Codex à rejouer. Clé de doublon de l'import sans `service`/`site`/`id` : à examiner ensuite (bloc distinct).
2. Tests des calculs de stats (total, taux, barres) : non couverts.
   `fixDate` accepte des dates impossibles (`31/02/2026`, `2026-13-45`) : défaut
   démontré, correctif à faire (import seulement, pas de changement de format).
3. Ajouter le projet au tableau « Projets consommateurs » de MD-LIB (accord requis).

## Acquis vérifiés
- Échappement relu le 02/12/2026 : import CSV sûr ; restauration JSON était
  exploitable (date/durée/statut/id non contrôlés), corrigée. Preuve
  navigateur : JSON piégé fictif, `window.PWNED` = 1 avant, absent après ;
  l'enregistrement valide est conservé, 2 invalides ignorés et signalés.
  Test conservé : `tests/test.js` (9 tests, 9 mutations rejetées le 02/12/2026,
  base verte avant mutation).

## Invariants
- Données en `localStorage` (`accompagnements_v1`) : sauvegarde = export JSON/CSV.
- Aucune donnée réelle dans le dépôt.
## Pistes
Aucune proposée.
