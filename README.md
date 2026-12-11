# suivi-accompagnements

Page unique (HTML/JS, sans dépendance) de suivi des accompagnements numériques
des conseillers numériques : saisie, filtres, statistiques, export CSV/JSON,
import de CSV pour regrouper les exports de plusieurs conseillers, onglet de
liens (`liens.json`).

- **Escale Cap 47** : déplacée le 11/12/2026 dans le dépôt `maswaddpt47-cmyk/escale-cap47`.
- **Données** : stockées dans le navigateur (`localStorage`), par poste. Elles
  contiennent des noms, téléphones et mails d'agents : exporter régulièrement
  (une alerte rappelle les saisies non exportées). Ne jamais les committer.
- **Hébergement** : fichiers statiques, compatibles hébergement mutualisé.
- **Travail sur ce dépôt** : [`CLAUDE.md`](CLAUDE.md) (Claude), [`AGENTS.md`](AGENTS.md)
  (Codex), état courant dans [`CHANTIERS.md`](CHANTIERS.md), débats dans
  [`AGORA.md`](AGORA.md). Règles communes : `maswaddpt47-cmyk/MD-LIB`.
