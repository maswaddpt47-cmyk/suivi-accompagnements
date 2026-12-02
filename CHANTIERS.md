# CHANTIERS — état courant de suivi-accompagnements

État au **02/12/2026** (Paris), base `main` `9c471a8` : socle de collaboration
posé (README, CLAUDE.md, AGENTS.md, AGORA.md, ce fichier), branche
`claude/socle-md-lib`. L'application n'a pas été modifiée.

AGORA installée le 02/12/2026 ; test d'auto-suffisance : pas encore passé.
Chaque décision à trancher est candidate à un bloc.

## Reste à faire (ordre recommandé)
1. Vérifier l'échappement : chaque `innerHTML` de `index.html` (tableau, stats,
   barres, listes, liens) passe-t-il par `esc()` ? Hypothèse non vérifiée ;
   l'import CSV/JSON est une entrée non fiable.
2. Distinguer durée inconnue et `0` avant toute moyenne ; clé de doublon de
   l'import sans `service`/`site`/`id` : à examiner (décision soumise, AGORA).
3. Un ou deux tests ciblés (`parseCSV`, `fixDate`, calcul des stats) avec jeu fictif.
4. Ajouter le projet au tableau « Projets consommateurs » de MD-LIB (accord requis).

## Invariants
- Données en `localStorage` (`accompagnements_v1`) : sauvegarde = export JSON/CSV.
- Aucune donnée réelle dans le dépôt.
## Pistes
Aucune proposée.
