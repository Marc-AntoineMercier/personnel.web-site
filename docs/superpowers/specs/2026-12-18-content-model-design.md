# Modèle de contenu du site (chantier 1, `feature.content-model`)

## Intention

Le site doit montrer ce que Marc-Antoine connaît et ce qu'il sait faire, pour que les visiteurs le contactent. Le contenu (projets, compétences, profil) se modifie en éditant des fichiers `.tsx` typés, sans toucher aux composants. Ce chantier pose les données et leur lecture. Il ne produit aucune interface.

## Objectifs

- Ajouter un projet = déposer un seul fichier `src/content/projects/<slug>.project.tsx`. Aucun autre fichier à modifier.
- Compétences et projets sont reliés : un projet cite des compétences par identifiant typé, et une compétence connaît les projets qui l'utilisent (c'est sa preuve).
- Textes localisés fr/en. Le typage refuse une locale manquante. À l'exécution, repli sur la locale de référence (`fr`), comme le blog.
- Le contact (courriel, canaux, disponibilité) vit dans un seul fichier de profil.
- Les chiffres affichés (nombre de projets, années de pratique, compétences en apprentissage) sont calculés depuis les données.

## Hors périmètre

- Aucune interface, aucune route, aucune clé de traduction d'interface, aucune image.
- Pas de page de détail de projet, pas d'entrée sitemap pour les projets (chantier `feature.projects`).
- Pas d'optimisation du bundle : les projets sont chargés d'avance pour garder les sélecteurs synchrones.

## Anti-objectifs

- Aucun contenu inventé. Les entrées de démonstration s'appellent `exemple-*` et portent `draft: true` : visibles en développement, jamais en production.
- Aucun pourcentage de maîtrise.
- Aucun chiffre écrit en dur dans un composant.
- Aucune étape manuelle d'enregistrement d'un projet.

## Contraintes

- Solid 2.0 (voir `AGENTS.md`). Le texte riche d'un projet est une fonction `() => JSX`, jamais du JSX au niveau du module : il créerait un nœud DOM unique, ni traduisible ni réutilisable.
- Conventions du dépôt : aucun commentaire dans le code, tests dans `tests/`, alias `@/`, barrels `index.ts`, types déduits des registres, services calqués sur le blog (`*.types`, `*.content`, `*.select`, façade).
- `make check` et le build avec `BASE_PATH` doivent passer.

## Approches

- **A. Un fichier par projet, chargé automatiquement (retenue).** Le slug vient du nom de fichier. Les compétences référencées sont typées depuis leur registre. Contrepartie : le compilateur ne connaît pas la liste des slugs, donc des tests valident chaque fichier.
- **B. Registre explicite**, comme `THEMES` et `DOWNLOADS`. Tout est typé, mais ajouter un projet oblige à modifier deux fichiers. Écartée.
- **C. Un fichier par langue**, comme le blog. Stack, liens et dates en double. Écartée.

## Choisi par Marc-Antoine

- Approche A.

## Proposé pendant la discussion, non contesté

- Projets et compétences reliés (compétence → « utilisée dans N projets », filtre par compétence).
- Trois niveaux de compétence plutôt que des pourcentages : `core`, `practiced`, `learning`.
- Contact centralisé dans un fichier de profil, utilisable partout dans le site.
- Texte riche d'un projet sous forme de fonction localisée.

## Mes appels (à vérifier)

- **Emplacement** : contenu dans `src/content/` (`profile.tsx`, `skills.tsx`, `projects/*.project.tsx`), logique dans `src/services/` (un service par sujet, comme `blog` et `download`).
- **Compétences** : registre explicite `SKILLS` via `defineSkill({ name, category, level })`. `SkillId` en est déduit. Le nom d'une technologie n'est pas traduit.
- **Catégories** : registres explicites pour les catégories de projets (web, mobile, api, desktop, games, iot) et de compétences, avec libellés localisés.
- **Projet** : `title`, `summary`, `category`, `skills`, `links` (liste libre `{ label, href }`, libellé localisé), `period` (`{ from, to? }` au format `AAAA-MM`, sans `to` = en cours), `role?` localisé, `featured?`, `draft?`, `Details?` localisé (fonction JSX).
- **Locales** : une liste typée des locales de contenu (`fr`, `en`), gardée par un test contre `src/locales/*.json` : ajouter `es.json` fait échouer le test tant que le contenu n'est pas à jour.
- **Brouillons** : même règle que le blog (visibles en développement seulement).
- **Tri des projets** : mis en avant d'abord, puis `period.from` décroissant, puis slug.
- **Garde-fous à la lecture** : nom de fichier invalide, compétence inconnue, locale manquante, période invalide, doublon : erreur explicite qui nomme le fichier.
- **Sélecteurs purs** (sources en argument, comme `selectPosts`) avec une façade qui lie le vrai contenu : projets (filtres par catégorie, compétence, mise en avant), projet par slug, catégories utilisées avec leur effectif, compétences groupées avec leur nombre de projets, profil, statistiques.
- **Tests** : sélecteurs sur des données de test, plus un test qui valide tout le vrai contenu, brouillons compris, pour qu'un fichier invalide fasse échouer la CI.

## Laissé au constructeur

- Noms exacts de fichiers et de fonctions, découpage interne des services, messages d'erreur.
- Forme exacte des champs du profil (réseaux, canaux) tant que le courriel, les canaux, la disponibilité et la date de début de carrière y sont.
