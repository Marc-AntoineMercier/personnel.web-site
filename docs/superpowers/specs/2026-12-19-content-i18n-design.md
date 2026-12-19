# Textes du contenu dans les dictionnaires i18n

Remplace la partie « objets `{ fr, en }` » de `2026-12-18-content-model-design.md`.

## Pourquoi

Jusqu'ici, créer un projet ou changer le profil obligeait à écrire chaque texte deux fois dans le
fichier de contenu (`{ fr: '…', en: '…' }`). Le reste du site passe déjà par `src/locales/fr.json`
et `en.json`. Deux mécanismes pour la même chose, et une troisième langue demandait de modifier
tous les fichiers de contenu.

## Principe

- Les fichiers de `src/content/` ne contiennent plus que des **données** : catégorie, compétences,
  période, liens (genre + adresse), `featured`, `draft`.
- Tous les **textes** vivent dans `src/locales/{fr,en}.json`, sous la clé `content`.
- Ajouter une langue = ajouter un fichier JSON. Aucun fichier de contenu à toucher.

## Où sont les textes

| Texte | Clé |
| --- | --- |
| Titre, résumé d'un projet | `content.projects.<slug>.title`, `.summary` |
| Rôle (facultatif) | `content.projects.<slug>.role` |
| Description détaillée (facultative, liste de paragraphes) | `content.projects.<slug>.details` |
| Étiquette d'un lien | `content.links.<genre>` (`source`, `github`…) |
| Catégories de projets, de compétences | `content.projectCategories.<id>`, `content.skillCategories.<id>` |
| Profil | `content.profile.{roles,headline,bio,quote,availability}` |

Le `<slug>` est le nom du fichier : `exemple-web.project.tsx` → `content.projects.exemple-web`.
Les noms de compétences (TypeScript, Solid…) restent dans `src/content/skills.tsx` : ce sont des
noms propres, identiques dans toutes les langues.

## Ajouter un projet

1. Créer `src/content/projects/<slug>.project.tsx` avec `defineProject({ category, skills, links, period })`.
2. Ajouter `content.projects.<slug>` (`title`, `summary`, et au besoin `role`, `details`) dans
   `fr.json` **et** `en.json`.

Les types viennent des JSON : `category` et le `kind` d'un lien n'acceptent que des clés qui
existent dans `fr.json`. Un genre de lien ou une catégorie de plus s'ajoute dans les deux JSON.

## Vérifications

- Au chargement (donc au build), `readProjectSources` refuse un projet dont le titre ou le résumé
  manque ou est vide dans une langue, ou dont `role` / `details` n'existe que dans une langue.
- `tests/contexts/i18n.test.tsx` exige déjà les mêmes clés dans toutes les langues, listes
  comprises (`bio.0`, `bio.1`…).
- `tests/content/content.test.ts` vérifie que chaque catégorie, genre de lien et profil est écrit
  dans chaque langue, et qu'aucun texte ne décrit un projet qui n'existe pas.

## Lecture

`textsFor(locale)` (`src/contexts/i18n/i18n.translate.ts`) donne `find`, `text` et `list` sans
passer par le contexte : les services s'en servent. `createI18n` utilise la même fonction, donc le
repli sur le français est identique partout. Une clé absente s'affiche telle quelle.

## Approches écartées

- **Garder `{ fr, en }` dans les fichiers de contenu** : un manque est une erreur de type, mais
  c'est un second mécanisme et il faut toucher chaque fichier pour ajouter une langue.
- **Un fichier JSON par projet** : tout est regroupé par langue, comme le reste du site.

## Changement de comportement

`Details` n'est plus un composant JSX par langue mais une liste de paragraphes (`details`). Un
texte riche (lien, gras, liste) serait à traiter comme le blog, par des fichiers MDX par langue.
