# Design system du site (chantier 2, `feature.design-system`)

## Intention

Donner au site son identité visuelle, « Papier » (clair) et son pendant sombre « Encre », sous forme de système : variables de thème, échelle typographique, forme commune et briques réutilisables. Les chantiers suivants (`layout`, `hero`, `about`, `skills`, `projects`, `contact`) assemblent des pages sans rien redessiner. Le visiteur doit sentir une page imprimée avec soin, pas un modèle de site de développeur.

## Objectifs

- Deux thèmes remplacent Light et Dark : **Papier** (clair, thème par défaut) et **Encre** (sombre). Forest est conservé tel quel.
- Palette validée par Marc-Antoine sur la planche de style :
  - Papier : fond `#f5efe4`, surface `#ece4d3`, texte `#1f1a14`, discret `#685e4f`, filet `#d6cbb6`, accent `#b8431f`.
  - Encre : fond `#16120e`, surface `#211b15`, texte `#f1e9da`, discret `#a89c88`, filet `#3a3128`, accent `#e0764f`.
- Typographie : titres en Fraunces (avec italique pour l'accent d'un mot), texte en Inter. Échelle fluide : display, title, heading, subheading, body, small, label (majuscules espacées).
- Forme commune à tous les thèmes : angles de 3 à 4 px, filets de 1 px, aucune ombre, anneau de focus de 2 px en accent (décalé de 3 px), motif du filet de 3 px en accent sur le bord gauche (carte, encadré, notification).
- Un grain très léger sur le fond, qui donne l'aspect papier.
- Briques : `Container`, `Kicker`, `SectionHeading`, `Button` (plein ou à trait, lien ou bouton), `TextLink`, `Chip` (maîtrisé, pratiqué, en apprentissage), `Card`.
- Composants existants alignés sur le système : notifications, menu déroulant, encadré du blog, lien de téléchargement, texte du blog.
- Lisibilité garantie par un test de contraste (WCAG AA) sur chaque thème.
- Une page `/styleguide`, visible en développement seulement, qui montre toutes les briques dans le thème courant.

## Hors périmètre

- Aucune mise en page du site (en-tête, navigation, pied de page) : chantier `layout`.
- Aucune section de page (hero, à propos, compétences, projets, contact).
- Aucune nouvelle animation au-delà de transitions courtes au survol et au focus, aucune nouvelle icône, aucun changement du système de curseur.
- La page d'accueil provisoire reste en place jusqu'au chantier `hero`. Elle prend le nouveau look par les variables de thème.

## Anti-objectifs

- Aucun indigo, aucun dégradé, aucun effet de verre, aucune ombre douce, aucun coin très arrondi.
- Aucune couleur écrite en dur dans un composant : tout passe par les variables de thème.
- Aucune nouvelle dépendance.
- L'accent n'est jamais la seule indication : un lien est souligné, un état a un texte.

## Contraintes

- Solid 2.0 (voir `AGENTS.md`). Conventions du dépôt : aucun commentaire dans le code, tests dans `tests/`, alias `@/`, barrels `index.ts`.
- Les identifiants de thème `light` et `dark` sont conservés : les stratégies, la persistance et les tests en dépendent. Seuls leur nom affiché et leurs valeurs changent.
- Les thèmes ne portent que des couleurs et des polices. L'échelle typographique, les angles, les filets et l'anneau de focus vivent dans `src/styles/index.css` (`@theme`), communs à tous les thèmes.
- Les animations respectent `prefers-reduced-motion`. Le grain est coupé avec `prefers-contrast: more`.
- `make check` et `make build-pages` doivent passer.

## Approches

- **A. Composants Solid avec Tailwind, variantes en tableaux typés (retenue).** Comme `typeClasses` dans les notifications. Aucune dépendance, variantes testables. Contrepartie : chaque variante s'écrit à la main (une dizaine en tout).
- **B. Classes CSS toutes faites** (`.btn`, `.chip`) dans la feuille de style. Rapide, mais plus de composants typés ni de tests de variantes, et c'est à contre-courant des composants actuels. Écartée.
- **C. Une bibliothèque de variantes** (tailwind-variants ou équivalent). API propre, mais une dépendance de plus pour une dizaine de composants, alors que `class` accepte déjà tableaux et objets dans Solid 2. Écartée.

## Choisi par Marc-Antoine

- Direction **A · Papier**, avec son pendant sombre **Encre** (« Je valide » sur la planche de style).

## Proposé pendant la discussion, non contesté

- Remplacer l'accent indigo des thèmes actuels (le plus « généré par IA »).
- Forme commune sans ombre, filet gauche en accent, grain léger.
- Test de contraste des thèmes ; si l'accent de Papier est trop pâle sur la teinte « surface » (environ 4,3:1 mesuré à la main, seuil 4,5:1), il est foncé d'un cran, vers `#b0401d`.

## Mes appels (à vérifier)

- **Noms des thèmes** : « Papier » et « Encre ». Forest garde son nom anglais, à harmoniser plus tard si tu le veux.
- **Couleurs sémantiques** : `ThemeColors` gagne `success` et `danger` (obligatoires, donc définies dans les trois thèmes). Vert mousse et cramoisi foncé (distinct du terracotta), valeurs fixées par le test de contraste (au moins 4,5:1 sur `surface`). « Info » reste neutre, en texte normal.
- **Notification** : fond `surface`, filet de 1 px, filet gauche de 3 px dans la couleur du type. Plus de bleu, vert, rouge de Tailwind, plus d'ombre, plus de grands arrondis.
- **Menu déroulant** : l'ombre disparaît, la séparation vient du filet et de la teinte de surface.
- **Fraunces** : ajout de l'italique (`wght-italic.css`), et de l'axe optique (`opsz.css`) s'il se charge sans alourdir. Contrôle du poids ajouté.
- **Grain** : calque fixe sur le fond, sans interaction, bruit en `soft-light` à faible opacité réglé par une variable `--grain-opacity`.
- **Échelle typographique** : jetons `--text-display` à `--text-label` dans `@theme`. Les valeurs sont ajustées à l'œil sur `/styleguide` contre la planche (titre d'environ 54 px sur la planche, fluide jusqu'à environ 96 px sur grand écran).
- **Emplacement** : une brique par fichier dans `src/components/`, exportée par `index.ts`, comme l'existant. Variantes en `Record<Variante, string>`. Les briques interactives branchent la directive `cursor` comme les composants actuels (`frame` pour `Button`, `underline` pour `TextLink`).
- **`Button`** : rend un `<a>` si `href` est donné, sinon un `<button type="button">`. Variantes `solid` et `outline`. `DownloadLink` réutilise le style `outline`.
- **`Chip`** : prend un niveau de compétence (`core`, `practiced`, `learning`) ou une variante neutre. Il ne traduit rien : le libellé vient de l'appelant.
- **`/styleguide`** : route `src/routes/styleguide.tsx`. En production elle affiche la page 404. Elle est exclue du sitemap par une liste d'exclusion dans `plugins/sitemap.ts` (avec test). Texte en français non traduit, c'est un outil de développement.
- **Tests** : `tests/contexts/theme.contrast.test.ts` avec un utilitaire de rapport de contraste dans `tests/helpers/`. Mise à jour des tests de thème existants (nom `Encre`, CSS attendu avec `success` et `danger`). Un test par brique (rendu, variantes, `<a>` ou `<button>`). Tests de la route `/styleguide` (visible en développement, 404 en production) et de l'exclusion du sitemap.
- **Hygiène du dépôt** : le dossier `.superpowers/` (maquettes de la discussion, travail des sous-agents) apparaît comme non suivi dans git. Je l'ajoute à `.gitignore` pour qu'il ne soit jamais commité.
- **Tests existants des composants** : ils ne vérifient pas les classes de style (sauf `border-2` du curseur), donc le restyle ne devrait rien casser.

## Vérification

- `make check` et `make build-pages`.
- Test de contraste vert sur les trois thèmes.
- À l'œil, sur `/styleguide` : Papier, Encre et Forest, comparés à la planche de style.

## Laissé au constructeur

- Valeurs exactes de l'échelle typographique et des espacements des briques.
- Couleurs `success` et `danger` (dans les contraintes de contraste ci-dessus).
- Noms précis des propriétés des briques, en suivant le style des composants existants.
