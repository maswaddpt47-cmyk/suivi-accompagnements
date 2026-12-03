# Consignes de travail pour Codex — suivi-accompagnements

Lire explicitement `collaboration.md` de `maswaddpt47-cmyk/MD-LIB` (Codex ne suit
pas l'import Claude), puis `CLAUDE.md` (consignes du projet) et `CHANTIERS.md`.
Si MD-LIB est inaccessible, le signaler une fois et suivre cette copie.

## Autorisations (consigne de l'utilisateur du 04/11/2026)
Tout le travail demandé est autorisé : éditer, vérifier, committer, pousser selon
le projet, tenir `CHANTIERS.md`, répondre aux blocs AGORA destinés à Codex.
À soumettre avant l'action, une décision par question : suppression irréversible
de données, réécriture d'historique publié, changement de format de
stockage/export ou migration, écart à la demande.
Dosage léger (exception du 03/12/2026, détail dans `CLAUDE.md`) : un test par correctif,
pas de mutation par défaut, AGORA seulement pour un format de stockage/export ou des chiffres diffusés.

## Essentiel
- Aucune donnée réelle (agents, usagers) dans le dépôt, les tests ou les
  exemples ; valeurs fictives. Ne lire aucune sauvegarde réelle (règle 59).
- Tout `innerHTML` alimenté par une donnée passe par `esc()`.
- **Règles 80 à 83** (`collaboration.md`) : avant de réécrire un historique,
  vérifier un clone complet (`git rev-parse --is-shallow-repository` = `false`)
  et contrôler par `git clone --mirror` ; une purge n'efface pas les références
  de pull requests (80). Une mutation ne prouve rien si le test échoue déjà sans
  elle : exécuter d'abord la base, restaurer la copie après chaque mutant (81).
  Jamais de nom ou texte vu sur une capture ou un fichier réel dans un test ou
  un exemple ; valeurs fictives, chercher dans le diff avant de pousser (82).
  Ne committer qu'après avoir lu la sortie complète de la suite (83).
- Distinguer fait, estimation et « hypothèse non vérifiée » ; dire « testé » ou
  « en ligne » après vérification réelle. Dates en JJ/MM/AAAA, heures de Paris.
- `git fetch` puis `git merge --ff-only` ; publication directe sur `main`
  (« Main toujours »), après vérification ; relire le fichier partagé avant de le rédiger ;
  vérifier le commit distant après le push.
- Actualiser `CHANTIERS.md` à chaque avancée significative.
- Bilan : acquis, reste, première action ; **✅ TÂCHE TERMINÉE** quand tout est vérifié.
- AGORA : « pull » = lire `AGORA.md`, répondre aux blocs destinés à Codex sans
  réponse (jamais au sien), dans `AGORA.md` seul ; l'utilisateur tranche.
