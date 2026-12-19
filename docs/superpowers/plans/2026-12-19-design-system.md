# Design system : plan d'implémentation

> **Pour l'agent qui exécute :** sous-compétence requise : `superpowers:executing-plans` (ou `superpowers:subagent-driven-development`). Les étapes utilisent des cases `- [ ]`.

**Objectif :** donner au site le thème Papier (clair) et Encre (sombre), un socle CSS commun (échelle, forme, grain, focus) et sept briques réutilisables, puis aligner les composants existants.

**Architecture :** les thèmes ne portent que des couleurs et des polices (comme aujourd'hui) et gagnent deux couleurs de statut. L'échelle typographique, les angles, les filets, l'absence d'ombre, l'anneau de focus et le grain vivent dans `src/styles/index.css` (`@theme`). Les briques sont des composants Solid dans `src/components/`, variantes en `Record<Variante, string>`.

**Technologies :** Solid 2.0, Tailwind 4, Kobalte (déjà là), Vitest + jsdom, oxlint, TypeScript 7.

**Spec :** `docs/superpowers/specs/2026-12-19-design-system-design.md`

## Contraintes globales

- Solid 2.0 selon `AGENTS.md` : props jamais déstructurées, `createEffect(calcul, application)`, pas d'écriture dans un corps de composant.
- Aucun commentaire dans le code. Tests dans `tests/`. Alias `@/`. Barrels `index.ts`. Aucune nouvelle dépendance.
- Aucune couleur écrite en dur dans un composant : uniquement les utilitaires issus des variables de thème (`bg-background`, `text-accent`, `bg-success`…).
- Identifiants de thème `light` et `dark` conservés. Noms affichés « Papier » et « Encre ». Forest conservé.
- Les thèmes ne portent que des couleurs et des polices. L'échelle, les angles, les filets, le focus et le grain sont dans `src/styles/index.css`.
- Transitions courtes avec `motion-reduce:transition-none`. Grain coupé avec `prefers-contrast: more`.
- Commits : `[add] - …` ou `[update] - …`, en français sans accents dans le sujet, terminés par `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Un commit par tâche, ajouté par chemins (jamais `git add .`).
- `make check` et `make build-pages` passent avant la PR. La PR vise `dev`. Ne jamais fusionner.

## Points de vigilance (non couverts par une tâche seule)

- Un thème dont l'accent ou une couleur de statut passe sous 4,5:1 sur `surface` : test de contraste (tâche 1). L'accent de la spec (`#b8431f`) mesure environ 4,3:1 sur `#ece4d3` ; le plan part de `#b0401d`, que la spec autorise.
- Une brique utilisée sans fournisseur de contexte (pas de `CursorProvider`) : chaque test rend la brique seule.
- `Button` avec et sans `href` ; `download` et `rel` bien transmis : tâche 4.
- `/styleguide` qui fuit en production (contenu et sitemap) : tâche 7.
- Une couleur de palette Tailwind, un hexadécimal ou une ombre qui reviendrait plus tard dans un composant : test de balayage (tâche 6).

## Tâche 1 : thèmes Papier et Encre, couleurs de statut, test de contraste

**Fichiers :**
- Modifier : `src/contexts/theme/themes/{theme-definition,light.theme,dark.theme,forest.theme}.ts`
- Créer : `tests/helpers/contrast.ts`, `tests/contexts/theme.contrast.test.ts`
- Modifier : `tests/contexts/theme.document.test.ts`, `tests/contexts/theme.test.tsx`

**Interfaces :**
- Produit : `ThemeColors.success`, `ThemeColors.danger` (chaînes hexadécimales, obligatoires, rangées après `cursor`) ; `contrastRatio(a: string, b: string): number` dans `tests/helpers/contrast.ts` (hexadécimal `#rrggbb`, formule WCAG 2.x de luminance relative, symétrique).

**Valeurs exactes** (ordre des clés : background, surface, foreground, muted, border, accent, cursor, success, danger) :

| | Papier (`light`) | Encre (`dark`) | Forest (ajouts) |
|---|---|---|---|
| name | `Papier` | `Encre` | inchangé |
| background | `#f5efe4` | `#16120e` | inchangé |
| surface | `#ece4d3` | `#211b15` | inchangé |
| foreground | `#1f1a14` | `#f1e9da` | inchangé |
| muted | `#685e4f` | `#a89c88` | inchangé |
| border | `#d6cbb6` | `#3a3128` | inchangé |
| accent | `#b0401d` | `#e0764f` | inchangé |
| cursor | `#b0401d` | `#e0764f` | inchangé |
| success | `#3d6b3a` | `#7fb069` | `#86efac` |
| danger | `#9b2335` | `#e5737f` | `#fca5a5` |

Polices de Papier et d'Encre : `sans` Inter Variable, `heading` `"Fraunces Variable", ui-serif, Georgia, serif`, `mono` inchangée.

- [ ] **Étape 1 : écrire les tests qui échouent**
  - `theme.contrast.test.ts` : `contrastRatio('#000000','#ffffff')` vaut 21 (à 0,01 près) ; deux couleurs identiques valent 1 ; l'ordre des arguments ne change rien. Pour chaque thème de `THEMES`, ces paires atteignent au moins le seuil (`test.each`, message avec l'id du thème et la paire) : foreground/background 7, foreground/surface 7, muted/background 4,5, muted/surface 4,5, accent/background 4,5, accent/surface 4,5, success/surface 4,5, danger/surface 4,5.
  - `theme.document.test.ts` : `--theme-background:#f5efe4` et `--theme-cursor:#e0764f` présents ; la chaîne exacte du thème `custom` reprend les valeurs de Papier avec `foreground` à `#111111` et se termine par `--theme-cursor:#b0401d;--theme-success:#3d6b3a;--theme-danger:#9b2335;--theme-font-sans:A;…`.
  - `theme.test.tsx` : le second thème vaut `{ id: 'dark', name: 'Encre', scheme: 'dark' }`.
- [ ] **Étape 2 : lancer `npx vitest run tests/contexts`.** Attendu : échecs.
- [ ] **Étape 3 : implémenter** les valeurs du tableau et le type `ThemeColors`. Si une paire du test de contraste échoue encore, éclaircir ou foncer la couleur d'un cran seulement et le noter dans le commit.
- [ ] **Étape 4 : lancer `npx vitest run tests/contexts` puis `npx tsc --noEmit`.** Attendu : tout passe.
- [ ] **Étape 5 : commit** `[add] - themes Papier et Encre, couleurs de statut`.

## Tâche 2 : socle CSS (jetons, polices, focus, grain, texte du blog)

**Fichiers :**
- Modifier : `src/styles/index.css`
- Créer : `tests/styles/tokens.test.ts`

**Interfaces :**
- Consomme : variables `--theme-success`, `--theme-danger` de la tâche 1.
- Produit : utilitaires `bg-success`, `text-success`, `border-success`, `*-danger` ; `text-display`, `text-title`, `text-heading`, `text-subheading`, `text-body`, `text-small`, `text-label` ; `rounded-sm` (3 px), `rounded-md` (4 px) et `rounded` nu à 3 px ; plus aucun utilitaire `shadow-*` ; variable `--grain-opacity`.

**Contenu attendu de `index.css` :**
- Polices : remplacer l'import `fraunces/wght.css` par `fraunces/opsz.css` et ajouter `fraunces/opsz-italic.css` (même famille « Fraunces Variable », axes optique et graisse ; l'italique ne se télécharge que s'il est utilisé).
- `@theme` : `--color-success: var(--theme-success)` et `--color-danger: var(--theme-danger)` ; échelle `--text-display` (fluide, 3 rem à 6 rem, interligne 0,98, crénage −0,025em), `--text-title` (2 à 3,5 rem), `--text-heading` (1,5 à 2,25 rem), `--text-subheading` (1,375 rem), `--text-body` (1 rem, interligne 1,65), `--text-small` (0,875 rem), `--text-label` (0,75 rem, crénage 0,16em) ; `--radius-sm: 3px`, `--radius-md: 4px` (contrôler dans le CSS généré que `rounded` nu vaut aussi 3 px) ; `--shadow-*: initial`.
- Base : corps en `--font-sans`, `--text-body` ; `:focus-visible` en anneau de 2 px `--color-accent`, décalage 3 px.
- Grain : `body::before` fixe, `inset: 0`, `z-index: -1`, `pointer-events: none`, fond `var(--color-foreground)` découpé par un `mask-image` de bruit (SVG `feTurbulence` en URI de données, masque sur le canal alpha), `opacity: var(--grain-opacity)` définie sur `:root` (départ 0,08, à régler à l'œil jusqu'à ce qu'on ne le voie que de près, comme sur la planche). Masqué dans `@media (prefers-contrast: more)`.
- Texte du blog (`.prose`) : liens en `--color-foreground` soulignés avec `text-decoration-color: var(--color-accent)` et `text-underline-offset: 0.2em` ; filet de citation en `--color-accent`.

- [ ] **Étape 1 : écrire `tokens.test.ts`** qui lit `src/styles/index.css` et vérifie : pour chaque clé de `THEMES.light.colors` sauf `cursor`, la ligne `--color-<kebab>: var(--theme-<kebab>)` existe ; les sept jetons `--text-*` existent ; `--shadow-*: initial`, `--grain-opacity`, `prefers-contrast: more` et l'import `fraunces/opsz-italic.css` sont présents.
- [ ] **Étape 2 : lancer `npx vitest run tests/styles`.** Attendu : échecs.
- [ ] **Étape 3 : implémenter** le contenu ci-dessus.
- [ ] **Étape 4 : lancer `npx vitest run tests/styles` puis `npm run build`.** Attendu : tests verts, build réussi, et le CSS généré contient `.text-display` et `.bg-success`.
- [ ] **Étape 5 : commit** `[add] - jetons du design system : echelle, forme, grain`.

## Tâche 3 : `Container`, `Kicker`, `SectionHeading`

**Fichiers :**
- Créer : `src/components/{container,kicker,section-heading}.tsx`, `tests/components/{container,kicker,section-heading}.test.tsx`
- Modifier : `src/components/index.ts` (exporter les trois)

**Interfaces :**
- Produit :
  - `ContainerProps = ParentProps<{ class?: string }>` ; `Container(props)` rend un `<div>`.
  - `KickerProps = ParentProps<{ number?: string; class?: string }>` ; `Kicker(props)` rend un `<p>`.
  - `SectionHeadingProps = { number?: string; kicker: string; title: string; class?: string }` ; `SectionHeading(props)` rend un `<header>` contenant un `Kicker` puis un `<h2>`.

**Classes :** Container `mx-auto w-full max-w-5xl px-6 md:px-8`. Kicker `flex items-center gap-3 text-label uppercase text-muted before:h-px before:w-7 before:bg-foreground before:content-['']`, numéro dans un `<span>` `font-semibold text-accent`. Titre `mt-3 font-heading text-heading text-foreground`.

- [ ] **Étape 1 : écrire les tests qui échouent.**
  - Container : affiche ses enfants, porte `mx-auto` et `max-w-5xl`, fusionne `class`.
  - Kicker : affiche son texte ; avec `number="01"`, un élément `text-accent` contient `01` et précède le texte ; sans `number`, aucun `text-accent` ; fusionne `class`.
  - SectionHeading : un titre de niveau 2 dont le nom est `title` ; le surtitre `kicker` est affiché ; `number` est transmis ; le titre porte `font-heading`.
- [ ] **Étape 2 : lancer `npx vitest run tests/components`.** Attendu : échecs pour ces trois fichiers.
- [ ] **Étape 3 : implémenter** les trois composants et les exports.
- [ ] **Étape 4 : lancer `npx vitest run tests/components` puis `npx tsc --noEmit`.** Attendu : tout passe.
- [ ] **Étape 5 : commit** `[add] - briques de mise en page : conteneur, surtitre, titre de section`.

## Tâche 4 : `Button`, `TextLink`, `DownloadLink` sur `Button`

**Fichiers :**
- Créer : `src/components/{button,text-link}.tsx`, `tests/components/{button,text-link}.test.tsx`
- Modifier : `src/components/{download-link.tsx,index.ts}`

**Interfaces :**
- Produit :
  - `BUTTON_VARIANTS = ['solid', 'outline'] as const`, `ButtonVariant`.
  - `ButtonProps = ParentProps<{ variant?: ButtonVariant; href?: string; download?: string; type?: 'button' | 'submit'; disabled?: boolean; class?: string; onClick?: (event: MouseEvent) => void }>` ; `Button(props)` rend un `<a>` si `href` est défini, sinon un `<button>` (`type="button"` par défaut). Directive `cursor({ behavior: 'frame' })` sur les deux. Variante par défaut `solid`.
  - `TextLinkProps = ParentProps<{ href: string; external?: boolean; class?: string }>` ; `TextLink(props)` rend un `<a>` avec `cursor({ behavior: 'underline' })` ; si `external`, ajoute `target="_blank"` et `rel="noopener noreferrer"`.
- Consomme : `cursor` de `@/directives`.

**Classes :** Button de base `inline-flex items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-small font-medium transition-colors motion-reduce:transition-none disabled:opacity-50` ; `solid` `bg-foreground text-background hover:bg-accent` ; `outline` `border border-foreground text-foreground hover:border-accent hover:text-accent`. TextLink `text-foreground underline decoration-accent decoration-1 underline-offset-4 hover:text-accent`.

- [ ] **Étape 1 : écrire les tests qui échouent.**
  - Button : sans `href`, c'est un bouton de type `button` ; `type="submit"` est transmis ; `disabled` désactive ; un clic appelle `onClick` ; avec `href`, c'est un lien avec cet `href` ; `download` est transmis ; dans les deux cas `data-cursor="frame"` ; `solid` porte `bg-foreground` et `text-background`, `outline` porte `border-foreground` et pas `bg-foreground` ; `class` est fusionnée.
  - TextLink : lien avec son `href` et `data-cursor="underline"` ; sans `external`, ni `target` ni `rel` ; avec `external`, `target="_blank"` et un `rel` contenant `noopener` et `noreferrer` ; `class` fusionnée.
  - Le test existant de `DownloadLink` doit rester vert sans modification.
- [ ] **Étape 2 : lancer `npx vitest run tests/components`.** Attendu : échecs pour Button et TextLink.
- [ ] **Étape 3 : implémenter** les deux composants, faire rendre `DownloadLink` par `<Button variant="outline" href=… download=… class=…>`, ajouter les exports.
- [ ] **Étape 4 : lancer `npx vitest run tests/components` puis `npx tsc --noEmit`.** Attendu : tout passe.
- [ ] **Étape 5 : commit** `[add] - bouton et lien de texte, lien de telechargement en bouton`.

## Tâche 5 : `Chip` et `Card`

**Fichiers :**
- Créer : `src/components/{chip,card}.tsx`, `tests/components/{chip,card}.test.tsx`
- Modifier : `src/components/index.ts`

**Interfaces :**
- Consomme : `SkillLevel` depuis `@/services/skills/skill.types` (module exact, jamais le barrel `@/services`).
- Produit :
  - `ChipVariant = SkillLevel | 'neutral'`, `ChipProps = ParentProps<{ variant?: ChipVariant; class?: string }>` ; `Chip(props)` rend un `<span>`, variante par défaut `neutral`.
  - `CardProps = ParentProps<{ href?: string; class?: string }>` ; `Card(props)` rend un `<a>` (avec `cursor({ behavior: 'frame' })`) si `href`, sinon un `<div>`.

**Classes :** Chip de base `inline-flex items-center rounded-full border px-3 py-0.5 text-small` ; `core` `border-foreground bg-foreground text-background` ; `practiced` `border-foreground text-foreground` ; `learning` `border-dashed border-muted text-muted` ; `neutral` `border-border text-foreground`. Card `relative block rounded-sm border border-border bg-surface p-6 pl-7 before:absolute before:inset-y-5 before:-left-px before:w-[3px] before:bg-accent before:content-['']`, et pour le lien `hover:border-accent motion-reduce:transition-none`.

- [ ] **Étape 1 : écrire les tests qui échouent.**
  - Chip : chaque variante produit un `className` différent des trois autres ; `core` porte `bg-foreground` ; `learning` porte `border-dashed` ; sans `variant`, c'est le même rendu que `neutral` ; texte affiché ; `class` fusionnée.
  - Card : sans `href`, un `<div>` sans `data-cursor` ; avec `href`, un lien avec `data-cursor="frame"` ; enfants affichés ; `class` fusionnée.
- [ ] **Étape 2 : lancer `npx vitest run tests/components`.** Attendu : échecs pour Chip et Card.
- [ ] **Étape 3 : implémenter** les deux composants et les exports.
- [ ] **Étape 4 : lancer `npx vitest run tests/components` puis `npx tsc --noEmit`.** Attendu : tout passe.
- [ ] **Étape 5 : commit** `[add] - etiquette de competence et carte`.

## Tâche 6 : notifications, menu et encadré alignés, test de balayage

**Fichiers :**
- Modifier : `src/components/{toaster,select,callout}.tsx`, `tests/components/toaster.test.tsx`
- Créer : `tests/styles/no-hardcoded-style.test.ts`

**Interfaces :**
- Consomme : `bg-success`, `bg-danger` de la tâche 2.

**Changements :**
- Toast : `typeClasses` ne contient plus de palette Tailwind. Base `pointer-events-auto relative flex items-start gap-3 rounded-sm border border-border bg-surface p-3 pl-5 text-foreground before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:content-['']` ; filet par type : `info` `before:bg-foreground`, `success` `before:bg-success`, `error` `before:bg-danger`. Plus de `shadow-lg` ni de `rounded-lg`.
- Menu déroulant : retirer `shadow-lg` du contenu.
- Encadré : `my-6 rounded-sm border border-border border-l-[3px] border-l-accent bg-surface p-4` ; titre en `font-heading font-semibold`.

- [ ] **Étape 1 : écrire les tests qui échouent.**
  - `toaster.test.tsx` : le toast `info`, `success` et `error` portent chacun leur classe de filet (`before:bg-foreground`, `before:bg-success`, `before:bg-danger`) et aucune ne contient `shadow`.
  - `no-hardcoded-style.test.ts` : lit tous les `.ts` et `.tsx` de `src/` sauf `src/contexts/theme/themes/` et vérifie qu'aucun ne contient (a) un hexadécimal `#[0-9a-fA-F]{3,8}\b`, (b) une classe de palette Tailwind (`(bg|text|border|ring|fill|stroke|from|to|via|outline|decoration|divide)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)\b`), (c) un utilitaire d'ombre (`(?<![\w-])shadow(?:-[a-z0-9]+)?(?![\w-])`). Le message d'échec nomme le fichier et la correspondance.
- [ ] **Étape 2 : lancer `npx vitest run tests/components tests/styles`.** Attendu : échecs (toaster, select).
- [ ] **Étape 3 : implémenter** les changements ci-dessus.
- [ ] **Étape 4 : lancer `npx vitest run` puis `npx tsc --noEmit`.** Attendu : tout passe, y compris les tests existants de `Select`, `Callout` et `Toaster`.
- [ ] **Étape 5 : commit** `[update] - notifications, menu et encadre alignes sur le design system`.

## Tâche 7 : page `/styleguide` (développement seulement) et exclusion du sitemap

**Fichiers :**
- Créer : `src/routes/styleguide.tsx`, `tests/routes/styleguide.test.tsx`
- Modifier : `plugins/sitemap.ts`, `tests/plugins/sitemap.test.ts`, `file-routes.d.ts` (régénéré par le plugin)

**Interfaces :**
- Produit : `export const EXCLUDED_ROUTES: readonly string[]` dans `plugins/sitemap.ts`, valant `['styleguide']`, appliqué dans `collectRoutes` ; `export const route` et `export default function Styleguide()` dans la route.
- Consomme : toutes les briques, `Callout`, `ThemeSelect`, `LanguageSelect`, `useToast`, `THEME_LIST`.

**Comportement de la route :**
- Hors développement (`!import.meta.env.DEV`) : rend le composant par défaut de `src/routes/[...404].tsx`, et `route.preload` appelle `httpStatus(404)` comme cette route.
- En développement : un `Container` avec un `<h1>` « Guide de style » et huit `SectionHeading` numérotés 01 à 08, textes en français non traduits : Couleurs (pastilles `bg-background`, `bg-surface`, `bg-foreground`, `bg-muted`, `bg-border`, `bg-accent`, `bg-success`, `bg-danger` avec leur nom), Typographie (un exemple par jeton `text-*`), Boutons (`solid` et `outline`, en bouton, en lien et désactivé), Liens (`TextLink` interne et externe), Étiquettes (les quatre variantes), Cartes (statique et lien), Notifications (trois boutons qui déclenchent `info`, `success`, `error`), Encadré et sélecteurs (`Callout`, `ThemeSelect`, `LanguageSelect`).

- [ ] **Étape 1 : écrire les tests qui échouent.**
  - `styleguide.test.tsx`, en développement (fournisseurs de thème, de langue, de notifications) : un titre de niveau 1 « Guide de style », huit titres de niveau 2, des boutons nommés pour chaque variante, un lien externe avec `target="_blank"`, quatre étiquettes distinctes. Hors développement (`vi.stubEnv('DEV', false)`, `vi.resetModules()`, import dynamique de `@/routes/styleguide`) : le texte « Page Not Found » est affiché, « Guide de style » ne l'est pas, et `route` est exporté.
  - `sitemap.test.ts` : un fichier `styleguide.tsx` dans le dossier de routes n'apparaît pas dans `collectRoutes`, alors que `blog` et la racine y restent.
- [ ] **Étape 2 : lancer `npx vitest run tests/routes tests/plugins`.** Attendu : échecs.
- [ ] **Étape 3 : implémenter** la route et l'exclusion.
- [ ] **Étape 4 : lancer `npx vitest run`, `npx tsc --noEmit`, puis `npm run build`.** Attendu : tout passe. Contrôler `git status` : si `file-routes.d.ts` a changé, l'ajouter au commit.
- [ ] **Étape 5 : commit** `[add] - page /styleguide en developpement`.

## Tâche 8 : vérification finale, contrôle visuel, PR

**Interfaces :** aucune nouvelle.

- [ ] **Étape 1 : lancer `make check`.** Attendu : lint propre, `tsc` propre, tous les tests verts.
- [ ] **Étape 2 : lancer `make build-pages`.** Attendu : build réussi ; `dist/client/sitemap.xml` ne contient pas `styleguide` ; la chaîne « Guide de style » est absente de `dist/client`.
- [ ] **Étape 3 : contrôle visuel.** Lancer le serveur de développement, ouvrir `/styleguide` dans le navigateur intégré, le regarder en Papier, Encre et Forest (sélecteur de thèmes) et le comparer à la planche de style (titre en Fraunces avec italique accentué, filets, étiquettes, carte à filet gauche, grain discret, notifications à filet). Corriger les écarts par de petits commits `[update] - …`, puis relancer `make check`.
- [ ] **Étape 4 : pousser et ouvrir la PR.** `git push -u origin feature.design-system`, puis `gh pr create --base dev` (titre `[add] - design system`, corps : Résumé, À savoir, Éléments différés, Plan de test, terminé par `🤖 Generated with [Claude Code](https://claude.com/claude-code)`). Lier la PR à la session. Ne pas fusionner.
- [ ] **Étape 5 : mettre à jour la mémoire** (`site-presentation-chantiers.md` : PR n° 11 fusionnée, chantier design system fait avec son numéro de PR, suite des chantiers).
