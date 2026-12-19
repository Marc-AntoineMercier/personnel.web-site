import { afterEach, describe, expect, test, vi } from 'vitest';

import {
  getProject,
  getProjectCategories,
  getProjects,
  getVisibleProjectSources,
  parseProject,
  readProjectSources,
  selectProjectCategories,
  selectProjects,
  visibleProjectSources,
  type Localized,
  type ProjectRegistry,
  type ProjectSource,
} from '@/services';

import {
  DRAFT_CATEGORY,
  DRAFT_PROJECT,
  PUBLISHED_CATEGORY,
  PUBLISHED_PROJECT,
  mockProjectContent,
  unmockProjectContent,
} from '../helpers/project-fixtures';

const registry: ProjectRegistry = { skills: ['ts', 'react'], categories: ['web', 'iot'] };
const both = (text: string) => ({ fr: text, en: text });
const valid = {
  title: both('T'),
  summary: both('S'),
  category: 'web',
  skills: ['ts'],
  links: [{ label: both('Code'), href: 'https://github.com/x/y' }],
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
      role: both('Dev'),
      featured: true,
      draft: false,
      Details: { fr: () => null, en: () => null },
    };

    expect(parseProject('a.project.tsx', optional, registry)).toMatchObject({
      period: { from: '2026-01', to: '2026-03' },
      role: both('Dev'),
      featured: true,
      draft: false,
    });
  });

  test.each([
    [undefined, /default export/],
    [null, /default export/],
    [[], /Invalid project in a\.project\.tsx/],
    [{ ...valid, title: { fr: 'T' } }, /"title".*en/],
    [{ ...valid, summary: { fr: '', en: 'S' } }, /"summary".*fr/],
    [{ ...valid, category: 'nope' }, /"category"/],
    [{ ...valid, skills: ['nope'] }, /unknown skill "nope"/],
    [{ ...valid, skills: 'ts' }, /"skills"/],
    [{ ...valid, links: 'x' }, /a\.project\.tsx: "links" must be a list/],
    [{ ...valid, links: [null] }, /a\.project\.tsx: "links\[0\]"/],
    [{ ...valid, links: [{ label: both('x'), href: 'ftp://x' }] }, /"links\[0\]\.href"/],
    [{ ...valid, links: [{ label: { fr: 'x' }, href: 'https://x.dev' }] }, /"links\[0\]\.label"/],
    [{ ...valid, links: [{ label: { fr: 'x', en: '' }, href: 'https://x.dev' }] }, /"links\[0\]\.label".*en/],
    [{ ...valid, period: undefined }, /a\.project\.tsx: "period\.from"/],
    [{ ...valid, period: '2026-01' }, /a\.project\.tsx: "period\.from"/],
    [{ ...valid, period: { from: '2026-13' } }, /"period\.from"/],
    [{ ...valid, period: { from: '2026-05', to: '2026-04' } }, /"period\.to"/],
    [{ ...valid, role: { fr: 'x' } }, /"role"/],
    [{ ...valid, role: { fr: 'x', en: '' } }, /"role".*en/],
    [{ ...valid, featured: 'yes' }, /"featured"/],
    [{ ...valid, draft: 1 }, /"draft"/],
    [{ ...valid, Details: { fr: () => null } }, /"Details"/],
    [{ ...valid, Details: 'x' }, /a\.project\.tsx: "Details"/],
    [{ ...valid, Details: null }, /a\.project\.tsx: "Details"/],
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

  test.each(['My App.project.tsx', 'app.tsx', '-x-.project.tsx'])(
    'rejects the file name %s',
    (name) => {
      expect(() => readProjectSources({ [file(name)]: module(valid) }, registry)).toThrow(
        /must be named/,
      );
    },
  );

  test('rejects two files with the same slug', () => {
    expect(() =>
      readProjectSources(
        { '/a/x.project.tsx': module(valid), '/b/x.project.tsx': module(valid) },
        registry,
      ),
    ).toThrow(/Duplicate project slug "x"/);
  });

  test('names the faulty file when a module has no default export', () => {
    expect(() =>
      readProjectSources({ [file('bad.project.tsx')]: {} as never }, registry),
    ).toThrow(/bad\.project\.tsx/);
  });
});

function source(overrides: Partial<ProjectSource> & Pick<ProjectSource, 'slug'>): ProjectSource {
  return {
    title: both(overrides.slug), summary: both(''), category: 'web', skills: [], links: [],
    period: { from: '2026-01' }, ...overrides,
  };
}
const categories = { web: { fr: 'Web', en: 'Web' }, iot: { fr: 'Objets connectés', en: 'IoT' } };

describe('visibleProjectSources', () => {
  const sources = [source({ slug: 'a' }), source({ slug: 'b', draft: true })];

  test('drops drafts unless asked', () => {
    expect(visibleProjectSources(sources, false).map((s) => s.slug)).toEqual(['a']);
    expect(visibleProjectSources(sources, true).map((s) => s.slug)).toEqual(['a', 'b']);
  });
});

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
    expect(selectProjects(sources, 'fr').map((p) => p.slug)).not.toContain('wip');
    expect(selectProjects(sources, 'fr', { includeDrafts: true }).map((p) => p.slug)).toContain('wip');
  });

  test('exposes featured and draft as booleans', () => {
    const [plain] = selectProjects([source({ slug: 'plain' })], 'fr');
    expect([plain?.featured, plain?.draft]).toEqual([false, false]);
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

  test('leaves the role and the details absent when the source has none', () => {
    const [bare] = selectProjects([source({ slug: 'bare' })], 'fr');
    const [full] = selectProjects(
      [source({ slug: 'full', role: both('Solo'), Details: { fr: () => null, en: () => null } })],
      'fr',
    );

    expect(['role' in bare, 'Details' in bare]).toEqual([false, false]);
    expect(['role' in full, 'Details' in full]).toEqual([true, true]);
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

  test('exposes the visible sources the selectors read from', () => {
    const slugs = getVisibleProjectSources().map((s) => s.slug);
    expect(getProjects('fr').map((p) => p.slug).sort()).toEqual([...slugs].sort());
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
    expect(categories).toContain(PUBLISHED_CATEGORY);
    expect(categories).not.toContain(DRAFT_CATEGORY);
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
    expect(categories).toContain(DRAFT_CATEGORY);
    expect(facade.getVisibleProjectSources().map((source) => source.slug).sort()).toEqual(
      [DRAFT_PROJECT.slug, PUBLISHED_PROJECT.slug].sort(),
    );
  });
});
