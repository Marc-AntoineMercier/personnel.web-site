import { afterEach, describe, expect, test, vi } from 'vitest';

import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { LOCALES } from '@/contexts/i18n/i18n.locales';
import {
  checkProjectTexts,
  getProject,
  getProjectCategories,
  getProjects,
  getVisibleProjectSources,
  parseProject,
  readProjectSources,
  selectProjectCategories,
  selectProjects,
  visibleProjectSources,
  type ProjectRegistry,
  type ProjectSource,
  type ProjectTextRegistry,
} from '@/services';

import {
  DRAFT_CATEGORY,
  DRAFT_PROJECT,
  PUBLISHED_CATEGORY,
  PUBLISHED_PROJECT,
  mockProjectContent,
  unmockProjectContent,
} from '../helpers/project-fixtures';
import { fakeTexts } from '../helpers/texts';

const registry: ProjectRegistry = {
  skills: ['ts', 'react'],
  categories: ['web', 'iot'],
  linkKinds: ['source', 'github'],
};
const valid = {
  category: { id: 'web' },
  skills: [{ id: 'ts' }],
  links: [{ kind: 'source', href: 'https://github.com/x/y' }],
  period: { from: '2026-01' },
};
const file = (name: string) => `/src/content/projects/${name}`;

describe('parseProject', () => {
  test('accepts a valid project and keeps its fields', () => {
    expect(parseProject('a.project.tsx', valid, registry)).toMatchObject(valid);
  });

  test('accepts a project without skills or links', () => {
    expect(() =>
      parseProject('a.project.tsx', { ...valid, skills: [], links: [] }, registry),
    ).not.toThrow();
  });

  test('accepts the optional fields when they are valid', () => {
    const optional = {
      ...valid,
      period: { from: '2026-01', to: '2026-03' },
      featured: true,
      draft: false,
    };

    expect(parseProject('a.project.tsx', optional, registry)).toMatchObject({
      period: { from: '2026-01', to: '2026-03' },
      featured: true,
      draft: false,
    });
  });

  test.each([
    [undefined, /default export/],
    [null, /default export/],
    [[], /Invalid project in a\.project\.tsx/],
    [{ ...valid, category: { id: 'nope' } }, /"category"/],
    [{ ...valid, category: 'web' }, /"category"/],
    [{ ...valid, skills: [{ id: 'nope' }] }, /unknown skill: "nope"/],
    [{ ...valid, skills: ['ts'] }, /unknown skill: ts/],
    [{ ...valid, skills: [null] }, /unknown skill: null/],
    [{ ...valid, skills: 'ts' }, /"skills"/],
    [{ ...valid, links: 'x' }, /a\.project\.tsx: "links" must be a list/],
    [{ ...valid, links: [null] }, /a\.project\.tsx: "links\[0\]"/],
    [{ ...valid, links: [{ kind: 'source', href: 'ftp://x' }] }, /"links\[0\]\.href"/],
    [{ ...valid, links: [{ kind: 'nope', href: 'https://x.dev' }] }, /"links\[0\]\.kind".*source, github/],
    [{ ...valid, links: [{ href: 'https://x.dev' }] }, /"links\[0\]\.kind"/],
    [{ ...valid, period: undefined }, /a\.project\.tsx: "period\.from"/],
    [{ ...valid, period: '2026-01' }, /a\.project\.tsx: "period\.from"/],
    [{ ...valid, period: { from: '2026-13' } }, /"period\.from"/],
    [{ ...valid, period: { from: '2026-05', to: '2026-04' } }, /"period\.to"/],
    [{ ...valid, featured: 'yes' }, /"featured"/],
    [{ ...valid, draft: 1 }, /"draft"/],
  ])('rejects case %#', (raw, message) => {
    expect(() => parseProject('a.project.tsx', raw, registry)).toThrow(message);
  });

  test('names the faulty file', () => {
    expect(() => parseProject('bad.project.tsx', {}, registry)).toThrow(/bad\.project\.tsx/);
  });
});

describe('checkProjectTexts', () => {
  const dictionary = (entries: Record<string, Record<string, unknown>>): ProjectTextRegistry => ({
    locales: ['fr', 'en'],
    read: (locale, key) => entries[locale]?.[key],
  });
  const key = (field: string) => `content.projects.a.${field}`;
  const complete = {
    [key('title')]: 'T',
    [key('summary')]: 'S',
  };

  test('accepts a project that has a title and a summary in every language', () => {
    expect(() =>
      checkProjectTexts('a.project.tsx', 'a', dictionary({ fr: complete, en: complete })),
    ).not.toThrow();
  });

  test('accepts a role and details written in every language', () => {
    const full = { ...complete, [key('role')]: 'Dev', [key('details')]: ['P1', 'P2'] };

    expect(() =>
      checkProjectTexts('a.project.tsx', 'a', dictionary({ fr: full, en: full })),
    ).not.toThrow();
  });

  test('treats an empty list of details as no details', () => {
    const empty = { ...complete, [key('details')]: [] };

    expect(() =>
      checkProjectTexts('a.project.tsx', 'a', dictionary({ fr: empty, en: empty })),
    ).not.toThrow();
  });

  test.each([
    ['a missing title', { fr: complete, en: { [key('summary')]: 'S' } }, /"title" is missing in: en/],
    ['a blank summary', { fr: { ...complete, [key('summary')]: '  ' }, en: complete }, /"summary" is missing in: fr/],
    ['a project without texts', { fr: {}, en: {} }, /"title" is missing in: fr, en/],
    [
      'a role in one language only',
      { fr: { ...complete, [key('role')]: 'Dev' }, en: complete },
      /"role" is missing in: en/,
    ],
    [
      'details with a blank paragraph',
      {
        fr: { ...complete, [key('details')]: ['P1'] },
        en: { ...complete, [key('details')]: ['P1', ' '] },
      },
      /"details" is missing in: en/,
    ],
    [
      'details that are not a list',
      {
        fr: { ...complete, [key('details')]: ['P1'] },
        en: { ...complete, [key('details')]: 'P1' },
      },
      /"details" is missing in: en/,
    ],
  ])('rejects %s', (_, entries, message) => {
    expect(() =>
      checkProjectTexts('a.project.tsx', 'a', dictionary(entries)),
    ).toThrow(message);
  });

  test('names the faulty file', () => {
    expect(() =>
      checkProjectTexts('bad.project.tsx', 'a', dictionary({ fr: {}, en: {} })),
    ).toThrow(/bad\.project\.tsx/);
  });
});

describe('readProjectSources', () => {
  const module = (value: unknown) => ({ default: value });
  const texts: ProjectTextRegistry = { locales: ['fr', 'en'], read: () => 'text' };

  test('derives the slug from the file name', () => {
    const [project] = readProjectSources(
      { [file('my-app.project.tsx')]: module(valid) },
      registry,
      texts,
    );
    expect(project?.slug).toBe('my-app');
  });

  test.each(['My App.project.tsx', 'app.tsx', '-x-.project.tsx'])(
    'rejects the file name %s',
    (name) => {
      expect(() =>
        readProjectSources({ [file(name)]: module(valid) }, registry, texts),
      ).toThrow(/must be named/);
    },
  );

  test('rejects two files with the same slug', () => {
    expect(() =>
      readProjectSources(
        { '/a/x.project.tsx': module(valid), '/b/x.project.tsx': module(valid) },
        registry,
        texts,
      ),
    ).toThrow(/Duplicate project slug "x"/);
  });

  test('names the faulty file when a module has no default export', () => {
    expect(() =>
      readProjectSources({ [file('bad.project.tsx')]: {} as never }, registry, texts),
    ).toThrow(/bad\.project\.tsx/);
  });

  test('rejects a project whose texts are not written in every language', () => {
    expect(() =>
      readProjectSources(
        { [file('my-app.project.tsx')]: module(valid) },
        registry,
        { locales: ['fr', 'en'], read: () => undefined },
      ),
    ).toThrow(/my-app\.project\.tsx: "title" is missing in: fr, en/);
  });
});

function source(overrides: Partial<ProjectSource> & Pick<ProjectSource, 'slug'>): ProjectSource {
  return {
    category: PROJECT_CATEGORIES.web, skills: [], links: [], period: { from: '2026-01' }, ...overrides,
  };
}
const categories = ['web', 'iot'];

describe('visibleProjectSources', () => {
  const sources = [source({ slug: 'a' }), source({ slug: 'b', draft: true })];

  test('drops drafts unless asked', () => {
    expect(visibleProjectSources(sources, false).map((s) => s.slug)).toEqual(['a']);
    expect(visibleProjectSources(sources, true).map((s) => s.slug)).toEqual(['a', 'b']);
  });
});

describe('selectProjects', () => {
  const texts = fakeTexts();
  const sources = [
    source({ slug: 'old', period: { from: '2024-01', to: '2024-06' } }),
    source({ slug: 'new', period: { from: '2026-06' }, skills: [SKILLS.typescript], category: PROJECT_CATEGORIES.iot }),
    source({ slug: 'star', period: { from: '2023-01' }, featured: true }),
    source({ slug: 'wip', draft: true, period: { from: '2026-09' } }),
  ];

  test('orders featured first, then newest period, then slug', () => {
    expect(selectProjects(sources, texts).map((p) => p.slug)).toEqual(['star', 'new', 'old']);
  });

  test('hands over the skills as they are written, with their name, level and icon', () => {
    const [project] = selectProjects([sources[1]!], texts);

    expect(project?.skills).toEqual([
      {
        id: 'typescript',
        name: SKILLS.typescript.name,
        level: SKILLS.typescript.level,
        icon: SKILLS.typescript.icon,
      },
    ]);
  });

  test('breaks a tie on the period with the slug', () => {
    const tied = [source({ slug: 'b' }), source({ slug: 'a' })];
    expect(selectProjects(tied, texts).map((p) => p.slug)).toEqual(['a', 'b']);
  });

  test('hides drafts unless asked', () => {
    expect(selectProjects(sources, texts).map((p) => p.slug)).not.toContain('wip');
    expect(selectProjects(sources, texts, { includeDrafts: true }).map((p) => p.slug)).toContain('wip');
  });

  test('exposes featured and draft as booleans', () => {
    const [plain] = selectProjects([source({ slug: 'plain' })], texts);
    expect([plain?.featured, plain?.draft]).toEqual([false, false]);
  });

  test('filters by category, skill and featured', () => {
    expect(selectProjects(sources, texts, { category: 'iot' }).map((p) => p.slug)).toEqual(['new']);
    expect(selectProjects(sources, texts, { skill: 'typescript' }).map((p) => p.slug)).toEqual(['new']);
    expect(selectProjects(sources, texts, { featured: true }).map((p) => p.slug)).toEqual(['star']);
    expect(selectProjects(sources, texts, { category: 'unknown' })).toEqual([]);
  });

  test('flags an unfinished period as ongoing', () => {
    const projects = selectProjects(sources, texts);
    expect(projects.find((p) => p.slug === 'new')?.ongoing).toBe(true);
    expect(projects.find((p) => p.slug === 'old')?.ongoing).toBe(false);
  });

  test('reads the title, summary, role, details and link labels from the texts', () => {
    const rich = source({
      slug: 'rich',
      links: [{ kind: 'source', href: 'https://x.dev' }],
    });
    const [project] = selectProjects(
      [rich],
      fakeTexts({
        'content.projects.rich.title': 'Title',
        'content.projects.rich.summary': 'Summary',
        'content.projects.rich.role': 'Solo',
        'content.projects.rich.details': ['P1', 'P2'],
        'content.links.source': 'Source',
      }),
    );

    expect(project).toMatchObject({
      title: 'Title',
      summary: 'Summary',
      role: 'Solo',
      details: ['P1', 'P2'],
      links: [{ label: 'Source', href: 'https://x.dev' }],
    });
  });

  test('shows the key of a text that is missing', () => {
    const [project] = selectProjects([source({ slug: 'lost' })], texts);

    expect(project?.title).toBe('content.projects.lost.title');
  });

  test('leaves the role and the details absent when the project has none', () => {
    const [bare] = selectProjects([source({ slug: 'bare' })], texts);
    const [full] = selectProjects(
      [source({ slug: 'full' })],
      fakeTexts({
        'content.projects.full.role': 'Solo',
        'content.projects.full.details': ['P1'],
      }),
    );

    expect(['role' in bare!, 'details' in bare!]).toEqual([false, false]);
    expect(['role' in full!, 'details' in full!]).toEqual([true, true]);
  });

  test('returns nothing for no sources', () => {
    expect(selectProjects([], texts)).toEqual([]);
  });
});

describe('selectProjectCategories', () => {
  const sources = [source({ slug: 'a' }), source({ slug: 'b' }), source({ slug: 'c', category: PROJECT_CATEGORIES.iot, draft: true })];
  const texts = fakeTexts({
    'content.projectCategories.web': 'Web',
    'content.projectCategories.iot': 'IoT',
  });

  test('counts used categories in registry order and reads their labels', () => {
    expect(selectProjectCategories(sources, categories, texts)).toEqual([{ id: 'web', label: 'Web', count: 2 }]);
    expect(selectProjectCategories(sources, categories, texts, true)).toEqual([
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

  test('exposes the visible sources the selectors read from', () => {
    const slugs = getVisibleProjectSources().map((s) => s.slug);
    expect(getProjects('fr').map((p) => p.slug).sort()).toEqual([...slugs].sort());
  });

  test.each(['fr', 'en'])('writes every project in %s with the texts of that dictionary', (locale) => {
    const written = LOCALES[locale]?.content.projects as Record<
      string,
      { title: string; summary: string }
    >;

    for (const project of getProjects(locale)) {
      expect(project.title).toBe(written[project.slug]?.title);
      expect(project.summary).toBe(written[project.slug]?.summary);
    }
  });
});

describe('project facade over fixture sources', () => {
  const loadFacade = async () => {
    vi.resetModules();
    mockProjectContent([DRAFT_PROJECT, PUBLISHED_PROJECT]);
    return import('@/services/projects/project');
  };

  afterEach(() => {
    vi.unstubAllEnvs();
    unmockProjectContent();
    vi.resetModules();
  });

  test('in production, only the published project is exposed', async () => {
    vi.stubEnv('DEV', false);
    const facade = await loadFacade();
    const categories = facade.getProjectCategories('fr').map((category) => category.id);

    expect(facade.getProjects('fr').map((project) => project.slug)).toEqual([
      PUBLISHED_PROJECT.slug,
    ]);
    expect(facade.getProject(DRAFT_PROJECT.slug, 'fr')).toBeUndefined();
    expect(facade.getProject(PUBLISHED_PROJECT.slug, 'fr')).toBeDefined();
    expect(categories).toContain(PUBLISHED_CATEGORY.id);
    expect(categories).not.toContain(DRAFT_CATEGORY.id);
    expect(facade.getVisibleProjectSources().map((source) => source.slug)).toEqual([
      PUBLISHED_PROJECT.slug,
    ]);
  });

  test('in development, the draft project is exposed too', async () => {
    vi.stubEnv('DEV', true);
    const facade = await loadFacade();
    const categories = facade.getProjectCategories('fr').map((category) => category.id);

    expect(facade.getProjects('fr').map((project) => project.slug).sort()).toEqual(
      [DRAFT_PROJECT.slug, PUBLISHED_PROJECT.slug].sort(),
    );
    expect(facade.getProject(DRAFT_PROJECT.slug, 'fr')).toBeDefined();
    expect(categories).toContain(DRAFT_CATEGORY.id);
    expect(facade.getVisibleProjectSources().map((source) => source.slug).sort()).toEqual(
      [DRAFT_PROJECT.slug, PUBLISHED_PROJECT.slug].sort(),
    );
  });
});
