# Modèle de contenu Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Poser les données du site (projets, compétences, profil) sous forme de fichiers `.tsx` typés, avec leurs sélecteurs purs, sans aucune interface.

**Architecture:** Le contenu vit dans `src/content/` (registres de compétences et de catégories, profil, un fichier par projet chargé par `import.meta.glob`). La logique vit dans `src/services/` : un service par sujet (`localized`, `skills`, `projects`, `profile`), calqué sur `src/services/blog` (types, définition, lecture/validation, sélecteurs purs, façade qui lie le vrai contenu). Les identifiants de compétences et de catégories sont déduits des registres, comme `ThemeName` et `DownloadName`.

**Tech Stack:** TypeScript 7 strict, Solid 2.0 (`Component` pour le texte riche), Vite `import.meta.glob`, Vitest + jsdom.

**Spec:** `docs/superpowers/specs/2026-12-18-content-model-design.md`

## Global Constraints

- Branche `feature.content-model`, déjà créée depuis `dev`. Chaque commit : `[add] - …` ou `[update] - …`, terminé par la ligne `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Aucun commentaire dans le code. Tests dans `tests/`. Alias `@/`. Chaque dossier de service a un `index.ts` qui ré-exporte, branché dans `src/services/index.ts`.
- Solid 2.0 (voir `AGENTS.md`). Le texte riche d'un projet est une fonction `() => JSX`, jamais du JSX au niveau du module.
- Locales de contenu : `fr` et `en`, les deux obligatoires au typage. À l'exécution : repli sur `REFERENCE_LOCALE` (`fr`). Une liste typée des locales est gardée par un test contre `src/locales/*.json`.
- Un projet = un fichier `src/content/projects/<slug>.project.tsx` (slug en kebab-case, tiré du nom de fichier). Ajouter un projet ne modifie aucun autre fichier.
- Niveaux de compétence : `core`, `practiced`, `learning`. Aucun pourcentage.
- Période d'un projet : `{ from: 'AAAA-MM', to?: 'AAAA-MM' }`, sans `to` = en cours. Tri des projets : mis en avant d'abord, puis `period.from` décroissant, puis slug.
- Brouillons : même règle que le blog (visibles seulement si `import.meta.env.DEV`). Les entrées de démonstration s'appellent `exemple-*` et portent `draft: true`.
- Aucun contenu inventé. Les valeurs provisoires (niveaux, profil) sont listées à la fin du Task 6 pour que Marc-Antoine les remplace.
- Les fichiers de `src/content/` importent `define*` depuis le module précis (`@/services/projects/project.define`), jamais depuis un `index.ts` : l'import eager du glob créerait sinon un cycle.
- Un fichier de contenu invalide doit faire échouer le chargement avec un message qui nomme le fichier et le champ.
- `make check` (lint + typecheck + tests) et `make build-pages` doivent passer avant la PR.

## Review Focus

- Un fichier projet invalide (export par défaut absent, locale manquante, compétence inconnue) : l'erreur nomme le fichier et le champ, jamais « undefined is not a function ». Tests : Task 3.
- Une locale inconnue ou une valeur localisée absente à l'exécution : repli sur `fr`, aucun plantage. Tests : Task 1 et Task 4.
- Les brouillons ne sont jamais sélectionnés par défaut, ni pour les projets, ni pour les catégories, ni pour les décomptes de compétences. Tests : Task 4 et Task 5.
- Une compétence citée deux fois dans un projet compte une fois ; une compétence sans projet vaut 0, sans doublon ni `NaN`. Tests : Task 5.
- `careerStart` invalide ou dans le futur : les années de pratique valent 0, jamais `NaN` ni un nombre négatif. Tests : Task 6.

---

### Task 1: Textes localisés

**Files:**
- Create: `src/services/localized/localized.types.ts`, `src/services/localized/localized.ts`, `src/services/localized/index.ts`
- Modify: `src/services/index.ts` (ajouter `export * from './localized';`)
- Test: `tests/services/localized.test.ts`

**Interfaces:**
- Produces:
  - `const CONTENT_LOCALES = ['fr', 'en'] as const`
  - `type ContentLocale = (typeof CONTENT_LOCALES)[number]`
  - `type Localized<T> = Readonly<Record<ContentLocale, T>>`
  - `function isContentLocale(value: unknown): value is ContentLocale`
  - `function localize<T>(value: Localized<T>, locale: string, fallbackLocale?: ContentLocale): T` (repli par défaut : `REFERENCE_LOCALE`, importé depuis `@/contexts/i18n/i18n.locales`)
  - `function missingLocales(value: unknown): readonly ContentLocale[]` : locales dont la valeur est `undefined`, `null` ou `''`, ou toutes si `value` n'est pas un objet.

- [ ] **Step 1: Écrire les tests qui échouent** dans `tests/services/localized.test.ts`

```ts
const label: Localized<string> = { fr: 'bonjour', en: 'hello' };

test('content locales match the dictionaries in src/locales', () => {
  expect([...CONTENT_LOCALES].sort()).toEqual(Object.keys(LOCALES).sort());
});

test('content locales include the reference locale', () => {
  expect(CONTENT_LOCALES).toContain(REFERENCE_LOCALE);
});

test('a single-locale value is rejected by the type', () => {
  expectTypeOf<{ fr: string }>().not.toExtend<Localized<string>>();
});

test.each([['fr', true], ['en', true], ['es', false], [3, false], [undefined, false]])(
  'isContentLocale(%j) is %s',
  (value, expected) => expect(isContentLocale(value)).toBe(expected),
);

test('localize returns the wanted locale', () => {
  expect(localize(label, 'en')).toBe('hello');
});

test('localize falls back to the reference locale for an unknown locale', () => {
  expect(localize(label, 'es')).toBe('bonjour');
});

test('localize uses an explicit fallback', () => {
  expect(localize(label, 'es', 'en')).toBe('hello');
});

test('localize falls back when the wanted locale is absent at runtime', () => {
  expect(localize({ fr: 'bonjour' } as unknown as Localized<string>, 'en')).toBe('bonjour');
});

test.each([
  [label, []],
  [{ fr: 'a' }, ['en']],
  [{ fr: 'a', en: '' }, ['en']],
  [undefined, ['fr', 'en']],
  ['text', ['fr', 'en']],
])('missingLocales(%j) is %j', (value, expected) => {
  expect(missingLocales(value)).toEqual(expected);
});
```

Imports : `expectTypeOf`, `describe`, `expect`, `test` depuis `vitest` ; `LOCALES`, `REFERENCE_LOCALE` depuis `@/contexts/i18n/i18n.locales` ; le reste depuis `@/services`.

- [ ] **Step 2: Lancer les tests, vérifier l'échec**

Run: `npx vitest run tests/services/localized.test.ts`
Expected: FAIL (les exports de `@/services` n'existent pas).

- [ ] **Step 3: Implémenter** les trois fichiers selon les signatures ci-dessus. `localize` : lire `value[locale]` seulement si `isContentLocale(locale)`, sinon (ou si absent) `value[fallbackLocale]`, avec `??`. Utiliser `Object.hasOwn` pour `isContentLocale`.

- [ ] **Step 4: Lancer les tests, vérifier le succès**

Run: `npx vitest run tests/services/localized.test.ts && npx tsc --noEmit`
Expected: PASS, aucune erreur de type.

- [ ] **Step 5: Commit**

```bash
git add src/services/localized src/services/index.ts tests/services/localized.test.ts
git commit -m "[add] - textes localises du contenu"
```

---

### Task 2: Registres de compétences et de catégories

**Files:**
- Create: `src/services/skills/skill.types.ts`, `src/services/skills/skill.define.ts`, `src/services/skills/index.ts`, `src/content/categories.tsx`, `src/content/skills.tsx`
- Modify: `src/services/index.ts` (ajouter `export * from './skills';`)
- Test: `tests/content/content.test.ts` (créé ici, complété aux Tasks 3 et 6)

**Interfaces:**
- Consumes: `Localized<string>` (Task 1).
- Produces:
  - `const SKILL_LEVELS = ['core', 'practiced', 'learning'] as const` ; `type SkillLevel`
  - `type SkillCategoryId = keyof typeof SKILL_CATEGORIES` ; `type SkillId = keyof typeof SKILLS` (import `type` depuis `@/content/…`)
  - `type SkillDefinition = { readonly name: string; readonly category: SkillCategoryId; readonly level: SkillLevel }`
  - `function defineSkill(skill: SkillDefinition): SkillDefinition`
  - `src/content/categories.tsx` exporte `PROJECT_CATEGORIES` et `SKILL_CATEGORIES`, objets `as const satisfies Readonly<Record<string, Localized<string>>>` (le libellé localisé est la valeur).
  - `src/content/skills.tsx` exporte `SKILLS = { … } as const` construit avec `defineSkill`.

Contenu des registres (décisions, à copier tel quel) :
- `PROJECT_CATEGORIES` : `web` Web/Web, `mobile` Mobile/Mobile, `api` API/API, `desktop` Bureau/Desktop, `games` Jeux/Games, `iot` IoT/IoT.
- `SKILL_CATEGORIES` : `languages` Langages/Languages, `frontend` Interfaces/Frontend, `backend` Serveur/Backend, `mobile` Mobile/Mobile, `databases` Bases de données/Databases, `devops` Livraison et infra/Cloud & DevOps, `testing` Tests et docs/Testing & docs, `tools` Outils/Tools, `games` Jeux et 3D/Games & 3D, `hardware` Matériel et IoT/Hardware & IoT.
- `SKILLS` (uniquement des technologies vérifiables dans `package.json` ; niveaux provisoires `practiced`) : `typescript` « TypeScript » `languages` ; `solid` « Solid » `frontend` ; `tailwind` « Tailwind CSS » `frontend` ; `vite` « Vite » `tools` ; `vitest` « Vitest » `testing` ; `github-actions` « GitHub Actions » `devops`.

- [ ] **Step 1: Écrire les tests qui échouent** dans `tests/content/content.test.ts`

```ts
test.each([['project', PROJECT_CATEGORIES], ['skill', SKILL_CATEGORIES]])(
  '%s categories have every locale',
  (_, registry) => {
    for (const label of Object.values(registry)) expect(missingLocales(label)).toEqual([]);
  },
);

test('every skill has a name, a known category and a known level', () => {
  for (const skill of Object.values(SKILLS)) {
    expect(skill.name).not.toBe('');
    expect(Object.keys(SKILL_CATEGORIES)).toContain(skill.category);
    expect(SKILL_LEVELS).toContain(skill.level);
  }
});

test('an unknown skill category is rejected by the type', () => {
  expectTypeOf<{ category: 'nope' }>().not.toExtend<Pick<SkillDefinition, 'category'>>();
});
```

- [ ] **Step 2: Lancer les tests, vérifier l'échec**

Run: `npx vitest run tests/content/content.test.ts`
Expected: FAIL (modules introuvables).

- [ ] **Step 3: Implémenter** les types, `defineSkill` (retourne son argument, comme `defineTheme`) et les deux fichiers de contenu avec les valeurs ci-dessus. Les fichiers de contenu importent `defineSkill` depuis `@/services/skills/skill.define` et `Localized` en `import type`.

- [ ] **Step 4: Lancer les tests, vérifier le succès**

Run: `npx vitest run tests/content/content.test.ts && npx tsc --noEmit`
Expected: PASS, aucune erreur de type.

- [ ] **Step 5: Commit**

```bash
git add src/services/skills src/content/categories.tsx src/content/skills.tsx src/services/index.ts tests/content/content.test.ts
git commit -m "[add] - registres de competences et de categories"
```

---

### Task 3: Projets : types, définition, validation, chargement

**Files:**
- Create: `src/services/projects/project.types.ts`, `project.define.ts`, `project.parse.ts`, `project.content.ts`, `index.ts`
- Create: `src/content/projects/exemple-web.project.tsx`, `src/content/projects/exemple-api.project.tsx`
- Modify: `src/services/index.ts` (ajouter `export * from './projects';`), `tests/content/content.test.ts`
- Test: `tests/services/projects.test.ts`

**Interfaces:**
- Consumes: `Localized`, `missingLocales`, `CONTENT_LOCALES` (Task 1) ; `SkillId`, `SKILLS`, `PROJECT_CATEGORIES` (Task 2).
- Produces (`project.types.ts`) :
  - `type ProjectLink = { readonly label: Localized<string>; readonly href: string }`
  - `type ProjectPeriod = { readonly from: string; readonly to?: string }`
  - `type ProjectDetails = Component` (de `solid-js`)
  - `type ProjectShape<Category extends string = string, Skill extends string = string>` avec : `title`, `summary` (`Localized<string>`), `category: Category`, `skills: readonly Skill[]`, `links: readonly ProjectLink[]`, `period: ProjectPeriod`, `role?: Localized<string>`, `featured?: boolean`, `draft?: boolean`, `Details?: Localized<ProjectDetails>` (tous `readonly`)
  - `type ProjectCategoryId = keyof typeof PROJECT_CATEGORIES`
  - `type ProjectDefinition = ProjectShape<ProjectCategoryId, SkillId>`
  - `type ProjectSource = ProjectShape & { readonly slug: string }`
- Produces (autres fichiers) :
  - `function defineProject(project: ProjectDefinition): ProjectDefinition`
  - `type ProjectRegistry = { readonly skills: readonly string[]; readonly categories: readonly string[] }`
  - `function parseProject(file: string, raw: unknown, registry: ProjectRegistry): ProjectShape`
  - `function readProjectSources(modules?: Readonly<Record<string, { readonly default: unknown }>>, registry?: ProjectRegistry): readonly ProjectSource[]` ; valeurs par défaut : le glob `import.meta.glob('/src/content/projects/*.project.tsx', { eager: true })` et les clés de `SKILLS` et `PROJECT_CATEGORIES`.

Messages d'erreur (les tests s'appuient dessus) : `Invalid project in ${file}: ${message}` ; `Project file "${file}" must be named <slug>.project.tsx with a kebab-case slug` ; `Duplicate project slug "${slug}" in ${file}`. Messages de champ : `the default export must be a defineProject(...) object` ; `"<champ>" is missing in: <locales>` ; `"category" must be one of: …` ; `"skills" contains unknown skill "<id>"` ; `"links[<i>].href" must be an http(s) URL` ; `"period.from" must be a month such as 2026-09` ; `"period.to" must not be before "period.from"` ; `"featured" must be true or false` (idem `"draft"`). Le slug est valide s'il respecte `^[a-z0-9]+(?:-[a-z0-9]+)*$`.

- [ ] **Step 1: Écrire les tests qui échouent** dans `tests/services/projects.test.ts`

```ts
const registry: ProjectRegistry = { skills: ['ts', 'react'], categories: ['web', 'iot'] };
const both = (text: string) => ({ fr: text, en: text });
const valid = {
  title: both('T'), summary: both('S'), category: 'web', skills: ['ts'],
  links: [{ label: both('Code'), href: 'https://github.com/x/y' }],
  period: { from: '2026-01' },
};
const file = (name: string) => `/src/content/projects/${name}`;

describe('parseProject', () => {
  test('accepts a valid project and keeps its fields', () => {
    expect(parseProject('a.project.tsx', valid, registry)).toMatchObject(valid);
  });

  test('accepts a project without skills or links', () => {
    expect(() => parseProject('a.project.tsx', { ...valid, skills: [], links: [] }, registry)).not.toThrow();
  });

  test.each([
    [undefined, /default export/],
    [{ ...valid, title: { fr: 'T' } }, /"title".*en/],
    [{ ...valid, summary: { fr: '', en: 'S' } }, /"summary".*fr/],
    [{ ...valid, category: 'nope' }, /"category"/],
    [{ ...valid, skills: ['nope'] }, /unknown skill "nope"/],
    [{ ...valid, skills: 'ts' }, /"skills"/],
    [{ ...valid, links: [{ label: both('x'), href: 'ftp://x' }] }, /"links\[0\]\.href"/],
    [{ ...valid, links: [{ label: { fr: 'x' }, href: 'https://x.dev' }] }, /"links\[0\]\.label"/],
    [{ ...valid, period: { from: '2026-13' } }, /"period\.from"/],
    [{ ...valid, period: { from: '2026-05', to: '2026-04' } }, /"period\.to"/],
    [{ ...valid, role: { fr: 'x' } }, /"role"/],
    [{ ...valid, featured: 'yes' }, /"featured"/],
    [{ ...valid, draft: 1 }, /"draft"/],
    [{ ...valid, Details: { fr: () => null } }, /"Details"/],
  ])('rejects case %#', (raw, message) => {
    expect(() => parseProject('a.project.tsx', raw, registry)).toThrow(message);
  });

  test('names the faulty file', () => {
    expect(() => parseProject('bad.project.tsx', {}, registry)).toThrow(/bad\.project\.tsx/);
  });
});

describe('readProjectSources', () => {
  const module = (value: unknown) => ({ default: value });

  test('derives the slug from the file name', () => {
    const [project] = readProjectSources({ [file('my-app.project.tsx')]: module(valid) }, registry);
    expect(project?.slug).toBe('my-app');
  });

  test.each(['My App.project.tsx', 'app.tsx', '-x-.project.tsx'])('rejects the file name %s', (name) => {
    expect(() => readProjectSources({ [file(name)]: module(valid) }, registry)).toThrow(/must be named/);
  });

  test('rejects two files with the same slug', () => {
    expect(() =>
      readProjectSources({ '/a/x.project.tsx': module(valid), '/b/x.project.tsx': module(valid) }, registry),
    ).toThrow(/Duplicate project slug "x"/);
  });

  test('names the faulty file when a module has no default export', () => {
    expect(() => readProjectSources({ [file('bad.project.tsx')]: {} as never }, registry)).toThrow(/bad\.project\.tsx/);
  });
});
```

Ajouter dans `tests/content/content.test.ts` :

```ts
test('the real project files are valid', () => {
  expect(() => readProjectSources()).not.toThrow();
});

test('demo projects are drafts', () => {
  for (const source of readProjectSources()) {
    if (source.slug.startsWith('exemple-')) expect(source.draft).toBe(true);
  }
});

test('a project with an unknown skill or category is rejected by the type', () => {
  expectTypeOf<{ skills: ['nope'] }>().not.toExtend<Pick<ProjectDefinition, 'skills'>>();
  expectTypeOf<{ category: 'nope' }>().not.toExtend<Pick<ProjectDefinition, 'category'>>();
});
```

- [ ] **Step 2: Lancer les tests, vérifier l'échec**

Run: `npx vitest run tests/services/projects.test.ts tests/content/content.test.ts`
Expected: FAIL (`parseProject` et `readProjectSources` n'existent pas).

- [ ] **Step 3: Implémenter** types, `defineProject` (retourne son argument), `parseProject` (vérifie dans l'ordre : objet, `title`, `summary`, `category`, `skills`, `links`, `period`, puis les optionnels ; locales obligatoires via `missingLocales`, `Details` via `typeof === 'function'` par locale) et `readProjectSources` (nom de fichier, slug, doublons, puis `parseProject` sur `module.default` ; un module sans `default` doit produire l'erreur nommant le fichier). Même structure de messages que `parseFrontmatter` dans `src/services/blog/blog.frontmatter.ts`.

- [ ] **Step 4: Créer les deux projets de démonstration** (tous deux `draft: true`, textes fr et en, `category` et `skills` pris dans les registres du Task 2) :
  - `exemple-web.project.tsx` : titre « Exemple : application web », catégorie `web`, compétences `typescript`, `solid`, `tailwind`, un lien vers `https://github.com/Marc-AntoineMercier/personnel.web-site`, période `{ from: '2026-12' }` (en cours), `role` renseigné, `featured: true`, et `Details` avec deux fonctions `() => <p>…</p>` (fr et en).
  - `exemple-api.project.tsx` : catégorie `api`, compétences `typescript`, `vitest`, période `{ from: '2026-01', to: '2026-03' }`, sans `Details` ni `role`, `featured` absent.
  Importer `defineProject` depuis `@/services/projects/project.define`.

- [ ] **Step 5: Lancer les tests, vérifier le succès**

Run: `npx vitest run tests/services/projects.test.ts tests/content/content.test.ts && npx tsc --noEmit && npm run lint`
Expected: PASS, aucune erreur de type, lint propre.

- [ ] **Step 6: Commit**

```bash
git add src/services/projects src/content/projects src/services/index.ts tests/services/projects.test.ts tests/content/content.test.ts
git commit -m "[add] - projets en fichiers tsx : types, validation, chargement"
```

---

### Task 4: Projets : sélecteurs et façade

**Files:**
- Create: `src/services/projects/project.select.ts`, `src/services/projects/project.ts`
- Modify: `src/services/projects/project.types.ts`, `src/services/projects/index.ts`
- Test: `tests/services/projects.test.ts` (compléter)

**Interfaces:**
- Consumes: `ProjectSource`, `ProjectPeriod`, `ProjectDetails`, `readProjectSources` (Task 3) ; `localize`, `Localized` (Task 1) ; `PROJECT_CATEGORIES` (Task 2).
- Produces (types, dans `project.types.ts`) :
  - `type ProjectFilter = { readonly category?: string; readonly skill?: string; readonly featured?: boolean }`
  - `type ProjectSelection = ProjectFilter & { readonly includeDrafts?: boolean }`
  - `type Project = { readonly slug: string; readonly title: string; readonly summary: string; readonly category: string; readonly skills: readonly string[]; readonly links: readonly { readonly label: string; readonly href: string }[]; readonly period: ProjectPeriod; readonly ongoing: boolean; readonly role?: string; readonly featured: boolean; readonly draft: boolean; readonly Details?: ProjectDetails }`
  - `type ProjectCategoryCount = { readonly id: string; readonly label: string; readonly count: number }`
- Produces (fonctions) :
  - `visibleProjectSources(sources: readonly ProjectSource[], includeDrafts: boolean): readonly ProjectSource[]`
  - `selectProjects(sources: readonly ProjectSource[], locale: string, selection?: ProjectSelection): readonly Project[]`
  - `selectProjectCategories(sources: readonly ProjectSource[], categories: Readonly<Record<string, Localized<string>>>, locale: string, includeDrafts?: boolean): readonly ProjectCategoryCount[]` : ordre du registre, catégories sans projet omises
  - `getProjects(locale: string, filter?: ProjectFilter): readonly Project[]`, `getProject(slug: string, locale: string): Project | undefined`, `getProjectCategories(locale: string): readonly ProjectCategoryCount[]`, `getVisibleProjectSources(): readonly ProjectSource[]` : la façade lie `readProjectSources()` (évalué une fois au chargement du module) et `includeDrafts: import.meta.env.DEV`.

- [ ] **Step 1: Écrire les tests qui échouent** (dans `tests/services/projects.test.ts`)

```ts
function source(overrides: Partial<ProjectSource> & Pick<ProjectSource, 'slug'>): ProjectSource {
  return {
    title: both(overrides.slug), summary: both(''), category: 'web', skills: [], links: [],
    period: { from: '2026-01' }, ...overrides,
  };
}
const categories = { web: { fr: 'Web', en: 'Web' }, iot: { fr: 'Objets connectés', en: 'IoT' } };

describe('selectProjects', () => {
  const sources = [
    source({ slug: 'old', period: { from: '2024-01', to: '2024-06' } }),
    source({ slug: 'new', period: { from: '2026-06' }, skills: ['ts'], category: 'iot' }),
    source({ slug: 'star', period: { from: '2023-01' }, featured: true }),
    source({ slug: 'wip', draft: true, period: { from: '2026-09' } }),
  ];

  test('orders featured first, then newest period, then slug', () => {
    expect(selectProjects(sources, 'fr').map((p) => p.slug)).toEqual(['star', 'new', 'old']);
  });

  test('breaks a tie on the period with the slug', () => {
    const tied = [source({ slug: 'b' }), source({ slug: 'a' })];
    expect(selectProjects(tied, 'fr').map((p) => p.slug)).toEqual(['a', 'b']);
  });

  test('hides drafts unless asked', () => {
    expect(selectProjects(sources, 'fr', { includeDrafts: true }).map((p) => p.slug)).toContain('wip');
  });

  test('filters by category, skill and featured', () => {
    expect(selectProjects(sources, 'fr', { category: 'iot' }).map((p) => p.slug)).toEqual(['new']);
    expect(selectProjects(sources, 'fr', { skill: 'ts' }).map((p) => p.slug)).toEqual(['new']);
    expect(selectProjects(sources, 'fr', { featured: true }).map((p) => p.slug)).toEqual(['star']);
    expect(selectProjects(sources, 'fr', { category: 'unknown' })).toEqual([]);
  });

  test('flags an unfinished period as ongoing', () => {
    const projects = selectProjects(sources, 'fr');
    expect(projects.find((p) => p.slug === 'new')?.ongoing).toBe(true);
    expect(projects.find((p) => p.slug === 'old')?.ongoing).toBe(false);
  });

  test('localizes text, links, role and details, with fallback', () => {
    const rich = source({
      slug: 'rich', title: { fr: 'Titre', en: 'Title' }, role: { fr: 'Solo', en: 'Solo (en)' },
      links: [{ label: { fr: 'Code', en: 'Source' }, href: 'https://x.dev' }],
      Details: { fr: () => null, en: () => null },
    });
    const [en] = selectProjects([rich], 'en');
    const [es] = selectProjects([rich], 'es');
    expect([en?.title, en?.role, en?.links[0]?.label]).toEqual(['Title', 'Solo (en)', 'Source']);
    expect(es?.title).toBe('Titre');
    expect(typeof en?.Details).toBe('function');
  });

  test('falls back to French when a locale is absent at runtime', () => {
    const broken = source({ slug: 'broken', title: { fr: 'Seul' } as unknown as Localized<string> });
    expect(selectProjects([broken], 'en')[0]?.title).toBe('Seul');
  });

  test('returns nothing for no sources', () => {
    expect(selectProjects([], 'fr')).toEqual([]);
  });
});

describe('selectProjectCategories', () => {
  const sources = [source({ slug: 'a' }), source({ slug: 'b' }), source({ slug: 'c', category: 'iot', draft: true })];

  test('counts used categories in registry order and localizes labels', () => {
    expect(selectProjectCategories(sources, categories, 'en')).toEqual([{ id: 'web', label: 'Web', count: 2 }]);
    expect(selectProjectCategories(sources, categories, 'en', true)).toEqual([
      { id: 'web', label: 'Web', count: 2 }, { id: 'iot', label: 'IoT', count: 1 },
    ]);
  });
});

describe('project facade', () => {
  test('returns well-formed projects and nothing for an unknown slug or category', () => {
    for (const project of getProjects('fr')) expect(project.title).not.toBe('');
    expect(getProject('does-not-exist', 'fr')).toBeUndefined();
    expect(getProjects('fr', { category: 'unknown' })).toEqual([]);
    expect(getProjectCategories('fr').every((category) => category.count > 0)).toBe(true);
  });
});
```

- [ ] **Step 2: Lancer les tests, vérifier l'échec**

Run: `npx vitest run tests/services/projects.test.ts`
Expected: FAIL (`selectProjects` n'existe pas).

- [ ] **Step 3: Implémenter** les types, `project.select.ts` (même démarche que `selectPosts` : filtrer les brouillons, appliquer les filtres, localiser, trier) et la façade `project.ts`, puis ajouter `project.select` et `project` à `index.ts`.

- [ ] **Step 4: Lancer les tests, vérifier le succès**

Run: `npx vitest run tests/services/projects.test.ts && npx tsc --noEmit`
Expected: PASS, aucune erreur de type.

- [ ] **Step 5: Commit**

```bash
git add src/services/projects tests/services/projects.test.ts
git commit -m "[add] - selecteurs et facade des projets"
```

---

### Task 5: Compétences groupées avec leurs projets

**Files:**
- Create: `src/services/skills/skill.select.ts`, `src/services/skills/skill.ts`
- Modify: `src/services/skills/skill.types.ts`, `src/services/skills/index.ts`
- Test: `tests/services/skills.test.ts`

**Interfaces:**
- Consumes: `SkillLevel`, `SKILLS`, `SKILL_CATEGORIES` (Task 2) ; `getVisibleProjectSources` (Task 4) ; `localize` (Task 1). La façade importe `getVisibleProjectSources` depuis `@/services/projects/project`, pas depuis un `index.ts`.
- Produces (types) :
  - `type SkillRecord = { readonly name: string; readonly category: string; readonly level: SkillLevel }`
  - `type SkillEntry = { readonly id: string; readonly name: string; readonly level: SkillLevel; readonly projectCount: number; readonly projects: readonly string[] }`
  - `type SkillGroup = { readonly id: string; readonly label: string; readonly skills: readonly SkillEntry[] }`
- Produces (fonctions) :
  - `selectSkillGroups(input: { readonly skills: Readonly<Record<string, SkillRecord>>; readonly categories: Readonly<Record<string, Localized<string>>>; readonly projects: readonly { readonly slug: string; readonly skills: readonly string[] }[]; readonly locale: string }): readonly SkillGroup[]`
  - `getSkillGroups(locale: string): readonly SkillGroup[]`

Règles : groupes dans l'ordre du registre de catégories, groupes vides omis, compétence dont la catégorie est absente du registre ignorée. Dans un groupe : niveau (`core`, puis `practiced`, puis `learning`), puis `projectCount` décroissant, puis `name` (`localeCompare`). `projects` : slugs triés par ordre alphabétique, chaque projet compté une fois par compétence ; identifiants de compétence inconnus ignorés.

- [ ] **Step 1: Écrire les tests qui échouent** dans `tests/services/skills.test.ts`

```ts
const categories = {
  languages: { fr: 'Langages', en: 'Languages' },
  tools: { fr: 'Outils', en: 'Tools' },
  empty: { fr: 'Vide', en: 'Empty' },
};
const skills = {
  ts: { name: 'TypeScript', category: 'languages', level: 'core' },
  js: { name: 'JavaScript', category: 'languages', level: 'practiced' },
  go: { name: 'Go', category: 'languages', level: 'practiced' },
  rust: { name: 'Rust', category: 'languages', level: 'learning' },
  vite: { name: 'Vite', category: 'tools', level: 'practiced' },
  ghost: { name: 'Ghost', category: 'nowhere', level: 'core' },
} as const;
const projects = [
  { slug: 'b', skills: ['ts', 'vite', 'go'] },
  { slug: 'a', skills: ['ts', 'ts', 'go'] },
  { slug: 'c', skills: ['js', 'unknown'] },
];
const run = (locale = 'en') => selectSkillGroups({ skills, categories, projects, locale });

test('groups follow the registry order and drop empty or unknown categories', () => {
  expect(run().map((group) => group.id)).toEqual(['languages', 'tools']);
});

test('orders by level, then project count, then name', () => {
  const group = run().find((entry) => entry.id === 'languages');
  expect(group?.skills.map((skill) => skill.id)).toEqual(['ts', 'go', 'js', 'rust']);
});

test('counts each project once per skill and lists slugs alphabetically', () => {
  const ts = run().flatMap((group) => group.skills).find((skill) => skill.id === 'ts');
  expect(ts).toMatchObject({ projectCount: 2, projects: ['a', 'b'] });
});

test('a skill without project has a count of zero', () => {
  const rust = run().flatMap((group) => group.skills).find((skill) => skill.id === 'rust');
  expect(rust).toMatchObject({ projectCount: 0, projects: [] });
});

test('localizes labels with fallback to French', () => {
  expect(run('en')[0]?.label).toBe('Languages');
  expect(run('es')[0]?.label).toBe('Langages');
});

test('counts nothing when there is no project', () => {
  const groups = selectSkillGroups({ skills, categories, projects: [], locale: 'fr' });
  expect(groups.flatMap((group) => group.skills).every((skill) => skill.projectCount === 0)).toBe(true);
});

test('the facade returns groups whose counts match the visible projects', () => {
  const total = getSkillGroups('fr').flatMap((group) => group.skills);
  for (const skill of total) expect(skill.projectCount).toBe(skill.projects.length);
});
```

- [ ] **Step 2: Lancer les tests, vérifier l'échec**

Run: `npx vitest run tests/services/skills.test.ts`
Expected: FAIL (`selectSkillGroups` n'existe pas).

- [ ] **Step 3: Implémenter** types, `selectSkillGroups` (construire d'abord un `Map<skillId, Set<slug>>` à partir des projets, ce qui garantit le comptage unique) et la façade `getSkillGroups`, qui passe `SKILLS`, `SKILL_CATEGORIES` et `getVisibleProjectSources()`. Ajouter `skill.select` et `skill` à `index.ts`.

- [ ] **Step 4: Lancer les tests, vérifier le succès**

Run: `npx vitest run tests/services/skills.test.ts && npx tsc --noEmit`
Expected: PASS, aucune erreur de type.

- [ ] **Step 5: Commit**

```bash
git add src/services/skills tests/services/skills.test.ts
git commit -m "[add] - competences groupees avec leurs projets"
```

---

### Task 6: Profil et statistiques

**Files:**
- Create: `src/services/profile/profile.types.ts`, `profile.define.ts`, `profile.select.ts`, `stats.ts`, `profile.ts`, `index.ts`, `src/content/profile.tsx`
- Modify: `src/services/index.ts` (ajouter `export * from './profile';`), `tests/content/content.test.ts`
- Test: `tests/services/profile.test.ts`

**Interfaces:**
- Consumes: `Localized`, `localize` (Task 1) ; `getVisibleProjectSources` (Task 4, import depuis `@/services/projects/project`) ; `SKILLS` (Task 2).
- Produces (types) :
  - `type ProfileChannel = { readonly label: Localized<string>; readonly href: string }`
  - `type ProfileDefinition = { readonly name: string; readonly roles: Localized<readonly string[]>; readonly headline: Localized<string>; readonly bio: Localized<readonly string[]>; readonly quote?: Localized<string>; readonly availability: { readonly open: boolean; readonly label: Localized<string> }; readonly careerStart: string; readonly contact: { readonly email: string; readonly channels: readonly ProfileChannel[] } }`
  - `type Profile` : même forme avec les textes résolus (`roles: readonly string[]`, `headline: string`, `bio: readonly string[]`, `quote?: string`, `availability: { open: boolean; label: string }`, `contact.channels: readonly { label: string; href: string }[]`)
  - `type SiteStats = { readonly projects: number; readonly yearsOfPractice: number; readonly skillsLearning: number }`
- Produces (fonctions) :
  - `defineProfile(profile: ProfileDefinition): ProfileDefinition`
  - `selectProfile(definition: ProfileDefinition, locale: string): Profile`
  - `computeStats(input: { readonly projectCount: number; readonly careerStart: string; readonly learningCount: number; readonly now: Date }): SiteStats` : années = année UTC de `now` moins `careerStart`, bornées à 0 ; `careerStart` non numérique → 0
  - `getProfile(locale: string): Profile`, `getStats(now?: Date): SiteStats` (projets visibles, compétences de niveau `learning` dans `SKILLS`, `careerStart` du profil)
- `src/content/profile.tsx` exporte `PROFILE = defineProfile({...})`. Valeurs provisoires, repérables et sans effet puisqu'aucune interface ne les lit : `name: 'Marc-Antoine Mercier'` (nom du fichier de CV du dépôt) ; `roles` `['Développeur']` / `['Developer']` ; `headline` et `bio` « À écrire. » / « To write. » ; pas de `quote` ; `availability: { open: false, label: « À définir » / « To define » }` ; `careerStart: '2026'` ; `contact.email: 'contact@example.com'` ; un seul canal GitHub : `https://github.com/Marc-AntoineMercier`.

- [ ] **Step 1: Écrire les tests qui échouent** dans `tests/services/profile.test.ts`

```ts
const definition: ProfileDefinition = {
  name: 'N', roles: { fr: ['Dev'], en: ['Developer'] }, headline: { fr: 'Titre', en: 'Headline' },
  bio: { fr: ['P1', 'P2'], en: ['Q1'] }, availability: { open: true, label: { fr: 'Dispo', en: 'Open' } },
  careerStart: '2022', contact: { email: 'a@b.dev', channels: [{ label: { fr: 'Code', en: 'Source' }, href: 'https://x.dev' }] },
};

describe('selectProfile', () => {
  test('resolves every localized field', () => {
    expect(selectProfile(definition, 'en')).toEqual({
      name: 'N', roles: ['Developer'], headline: 'Headline', bio: ['Q1'],
      availability: { open: true, label: 'Open' }, careerStart: '2022',
      contact: { email: 'a@b.dev', channels: [{ label: 'Source', href: 'https://x.dev' }] },
    });
  });
  test('falls back to French and keeps the quote optional', () => {
    const profile = selectProfile({ ...definition, quote: { fr: 'Citation', en: 'Quote' } }, 'es');
    expect(profile.headline).toBe('Titre');
    expect(profile.quote).toBe('Citation');
    expect(selectProfile(definition, 'fr').quote).toBeUndefined();
  });
});

describe('computeStats', () => {
  const now = new Date('2026-12-18T00:00:00Z');
  test('computes the years of practice', () => {
    expect(computeStats({ projectCount: 3, careerStart: '2022', learningCount: 2, now }))
      .toEqual({ projects: 3, yearsOfPractice: 4, skillsLearning: 2 });
  });
  test.each(['2030', 'abc', ''])('careerStart %j gives zero years', (careerStart) => {
    expect(computeStats({ projectCount: 0, careerStart, learningCount: 0, now }).yearsOfPractice).toBe(0);
  });
  test('the facade returns whole non-negative numbers', () => {
    const stats = getStats(now);
    for (const value of Object.values(stats)) expect(Number.isInteger(value) && value >= 0).toBe(true);
  });
});
```

Ajouter dans `tests/content/content.test.ts` :

```ts
test('the profile is complete in every locale and well formed', () => {
  const { roles, headline, bio, quote, availability, contact, careerStart } = PROFILE;
  for (const value of [roles, headline, bio, availability.label, ...(quote ? [quote] : []), ...contact.channels.map((c) => c.label)]) {
    expect(missingLocales(value)).toEqual([]);
  }
  expect(roles.fr.length).toBeGreaterThan(0);
  expect(roles.en.length).toBeGreaterThan(0);
  expect(bio.fr.length).toBeGreaterThan(0);
  expect(bio.en.length).toBeGreaterThan(0);
  expect(careerStart).toMatch(/^\d{4}$/);
  expect(contact.email).toContain('@');
  for (const channel of contact.channels) expect(channel.href).toMatch(/^(https:\/\/|mailto:)/);
});
```

- [ ] **Step 2: Lancer les tests, vérifier l'échec**

Run: `npx vitest run tests/services/profile.test.ts tests/content/content.test.ts`
Expected: FAIL (`selectProfile`, `computeStats` et `PROFILE` n'existent pas).

- [ ] **Step 3: Implémenter** types, `defineProfile`, `selectProfile`, `computeStats` (`Number(careerStart)` doit être un entier, sinon 0), la façade et `src/content/profile.tsx` avec les valeurs provisoires ci-dessus. `profile.tsx` importe `defineProfile` depuis `@/services/profile/profile.define`.

- [ ] **Step 4: Lancer les tests, vérifier le succès**

Run: `npx vitest run tests/services/profile.test.ts tests/content/content.test.ts && npx tsc --noEmit`
Expected: PASS, aucune erreur de type.

- [ ] **Step 5: Commit**

```bash
git add src/services/profile src/content/profile.tsx src/services/index.ts tests/services/profile.test.ts tests/content/content.test.ts
git commit -m "[add] - profil et statistiques du site"
```

---

### Task 7: Vérification finale et pull request

**Files:** aucun fichier de code.

- [ ] **Step 1: Vérifier l'ensemble**

Run: `make check`
Expected: lint propre, `tsc --noEmit` sans erreur, tous les tests passent (les tests existants du blog, des thèmes, du curseur, etc. restent verts).

- [ ] **Step 2: Vérifier le build de production avec le chemin de base**

Run: `make build-pages`
Expected: build réussi, `dist/client/index.html` présent. Aucune interface n'a changé.

- [ ] **Step 3: Pousser la branche**

Run: `git push -u origin feature.content-model`
Expected: branche publiée.

- [ ] **Step 4: Ouvrir la PR vers `dev`**

```bash
gh pr create --base dev --title "[add] - modele de contenu" --body "<résumé : services localized, skills, projects, profile ; contenu dans src/content ; démos en brouillon ; valeurs provisoires du profil et des compétences à remplacer ; plan de test : make check et make build-pages>

🤖 Generated with [Claude Code](https://claude.com/claude-code)"
```

Expected: URL de la PR affichée. Ne jamais fusionner : Marc-Antoine s'en charge.

- [ ] **Step 5: Signaler les valeurs provisoires**

Dans le compte rendu final, lister : les niveaux `practiced` des six compétences de départ, le profil entier (`contact@example.com`, `careerStart: '2026'`, textes « À écrire. »), les deux projets de démonstration.
