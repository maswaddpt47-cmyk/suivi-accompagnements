# CHANTIERS — état courant de suivi-accompagnements

État au **02/12/2026** (Paris), `main` : socle (PR #1) et correctif de
restauration JSON (PR #2, `d55ccef`) mergés.

AGORA installée le 02/12/2026 ; test d'auto-suffisance : pas encore passé.
Chaque décision à trancher est candidate à un bloc.

## Reste à faire (ordre recommandé)
1. AG-001 (durée, option B) **livré le 02/12/2026**, relecture de livraison par
   Codex en attente (une seule, règle 58). Clé de doublon sans `service`/`site`/`id` :
   à examiner ensuite (bloc distinct).
2. Tests des calculs de stats (total, taux, barres) : non couverts.
   `fixDate` accepte des dates impossibles (`31/02/2026`, `2026-13-45`) : défaut
   démontré, correctif à faire (import seulement, pas de changement de format).
3. Ajouter le projet au tableau « Projets consommateurs » de MD-LIB (accord requis).

## Acquis vérifiés
- Échappement relu le 02/12/2026 : import CSV sûr ; restauration JSON était
  exploitable (date/durée/statut/id non contrôlés), corrigée. Preuve
  navigateur : JSON piégé fictif, `window.PWNED` = 1 avant, absent après ;
  l'enregistrement valide est conservé, 2 invalides ignorés et signalés.
  Tests : `tests/test.js` (17 tests, base verte). Mutations du 02/12/2026 : 14 sur
  le code B rejetées sur 15, le survivant « somme sur `data` » est équivalent
  (`a+null` = `a`). Non couvert : calcul du taux de résolution et des barres.

## Invariants
- Données en `localStorage` (`accompagnements_v1`) : sauvegarde = export JSON/CSV.
- Aucune donnée réelle dans le dépôt.
## Pistes
Aucune proposée.
