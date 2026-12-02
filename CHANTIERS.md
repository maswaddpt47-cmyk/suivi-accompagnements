# CHANTIERS — état courant de suivi-accompagnements

État au **02/12/2026** (Paris), base `main` `d255933` : socle de collaboration
mergé. Branche `claude/restauration-json` : restauration JSON assainie
(`cleanRec`) et `esc()` sur id, date, durée, statut du tableau.

AGORA installée le 02/12/2026 ; test d'auto-suffisance : pas encore passé.
Chaque décision à trancher est candidate à un bloc.

## Reste à faire (ordre recommandé)
1. Distinguer durée inconnue et `0` avant toute moyenne ; clé de doublon de
   l'import sans `service`/`site`/`id` : à examiner (décision soumise, AGORA).
2. Un ou deux tests ciblés (`parseCSV`, `fixDate`, calcul des stats) avec jeu fictif.
3. Ajouter le projet au tableau « Projets consommateurs » de MD-LIB (accord requis).

## Acquis vérifiés
- Échappement relu le 02/12/2026 : import CSV sûr ; restauration JSON était
  exploitable (date/durée/statut/id non contrôlés), corrigée. Preuve
  navigateur : JSON piégé fictif, `window.PWNED` = 1 avant, absent après ;
  l'enregistrement valide est conservé, 2 invalides ignorés et signalés.
  Test non conservé dans le dépôt (aucune suite) : à recréer au point 2.

## Invariants
- Données en `localStorage` (`accompagnements_v1`) : sauvegarde = export JSON/CSV.
- Aucune donnée réelle dans le dépôt.
## Pistes
Aucune proposée.
