import { afterEach, describe, expect, test, vi } from 'vitest';

import { SKILLS } from '@/content/skills';
import type { ProjectSource } from '@/services/projects/project.types';

import {
  PUBLISHED_PROJECT,
  PUBLISHED_SKILL,
  mockProfileTexts,
  mockProjectContent,
  unmockProjectContent,
} from '../helpers/project-fixtures';

vi.setConfig({ testTimeout: 15_000 });

type Options = {
  sources?: readonly ProjectSource[];
  profile?: Record<string, unknown>;
  profileTexts?: Record<string, Record<string, unknown>>;
  locale?: string;
};

function project(slug: string, featured?: boolean): ProjectSource {
  return {
    ...PUBLISHED_PROJECT,
    slug,
    ...(featured !== undefined && { featured }),
  };
}

async function load({
  sources = [],
  profile = {},
  profileTexts = {},
  locale = 'fr',
}: Options = {}) {
  vi.resetModules();
  mockProjectContent(sources);
  mockProfileTexts(profileTexts);
  vi.doMock('@/content/profile', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/content/profile')>();

    return { PROFILE: { ...actual.PROFILE, ...profile } };
  });

  const [{ renderApp }, components] = await Promise.all([
    import('../helpers/render-app'),
    import('@/components'),
  ]);

  return {
    render: (name: 'About' | 'FeaturedProjects' | 'SkillsOverview') => {
      const Component = components[name];

      return renderApp(() => <Component />, locale);
    },
  };
}

afterEach(() => {
  vi.useRealTimers();
  vi.doUnmock('@/content/profile');
  unmockProjectContent();
  vi.resetModules();
});

describe('<FeaturedProjects />', () => {
  test('is the projects section, labelled by its title', async () => {
    const { render } = await load({ sources: [project('a', true)] });
    const { getByRole } = render('FeaturedProjects');

    expect(getByRole('region', { name: 'Projets' })).toHaveAttribute('id', 'projects');
  });

  test('shows the featured projects only, three at most', async () => {
    const { render } = await load({
      sources: [
        project('a', true),
        project('b', true),
        project('c', true),
        project('d', true),
        project('e', false),
      ],
    });
    const { getAllByRole } = render('FeaturedProjects');
    const hrefs = getAllByRole('link').map((link) => link.getAttribute('href') ?? '');

    expect(hrefs.filter((href) => /\/projects\/./.test(href))).toHaveLength(3);
    expect(hrefs.some((href) => href.endsWith('/projects/e'))).toBe(false);
  });

  test('falls back to the first projects when none is featured', async () => {
    const { render } = await load({ sources: [project('a'), project('b')] });
    const { getAllByRole } = render('FeaturedProjects');

    expect(
      getAllByRole('link').filter((link) => /\/projects\/./.test(link.getAttribute('href') ?? '')),
    ).toHaveLength(2);
  });

  test('links to the page with every project', async () => {
    const { render } = await load({ sources: [project('a', true)] });
    const { getByRole } = render('FeaturedProjects');

    expect(getByRole('link', { name: 'Tous les projets' })).toHaveAttribute(
      'href',
      expect.stringMatching(/\/projects$/),
    );
  });

  test('says so when there is no project yet', async () => {
    const { render } = await load({ sources: [] });
    const { getByText, queryByRole } = render('FeaturedProjects');

    expect(getByText('Aucun projet pour le moment.')).toBeInTheDocument();
    expect(queryByRole('link', { name: 'Tous les projets' })).toBeNull();
  });
});

describe('<SkillsOverview />', () => {
  test('explains the three levels', async () => {
    const { render } = await load({ sources: [] });
    const { getByRole } = render('SkillsOverview');
    const legend = getByRole('list', { name: 'Niveaux' });

    expect(legend).toHaveTextContent('Maîtrisé');
    expect(legend).toHaveTextContent('Pratiqué');
    expect(legend).toHaveTextContent('En apprentissage');
  });

  test('links a skill used by a project to the search for that skill', async () => {
    const { render } = await load({ sources: [project('a')] });
    const { getByRole } = render('SkillsOverview');
    const name = SKILLS[PUBLISHED_SKILL as keyof typeof SKILLS].name;

    const link = getByRole('link', { name: name });

    expect(link.getAttribute('href')).toMatch(/\/projects\?q=skill(:|%3A)/);
    expect(link.getAttribute('href')).toContain(PUBLISHED_SKILL);
  });

  test('does not link a skill that no project uses', async () => {
    const { render } = await load({ sources: [] });
    const { queryAllByRole } = render('SkillsOverview');

    expect(queryAllByRole('link')).toHaveLength(0);
  });

  test('groups the skills under the title of their category', async () => {
    const { render } = await load({ sources: [] });
    const { getAllByRole } = render('SkillsOverview');

    expect(getAllByRole('heading', { level: 3 }).length).toBeGreaterThan(0);
  });
});

describe('<About />', () => {
  test('writes the paragraphs of the biography', async () => {
    const { render } = await load({
      profileTexts: { bio: { fr: ['Premier.', 'Deuxième.'], en: ['First.', 'Second.'] } },
    });
    const { getByText } = render('About');

    expect(getByText('Premier.')).toBeInTheDocument();
    expect(getByText('Deuxième.')).toBeInTheDocument();
  });

  test('shows the quote when there is one', async () => {
    const { render } = await load({
      profileTexts: { quote: { fr: 'Une citation.', en: 'A quote.' } },
      locale: 'en',
    });
    const { getByText } = render('About');

    expect(getByText('A quote.').tagName).toBe('BLOCKQUOTE');
  });

  test('shows the figures that are above zero and hides the others', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-06-01T00:00:00Z'));

    const { render } = await load({
      sources: [project('a'), project('b')],
      profile: { careerStart: '2020' },
    });
    const { getByText } = render('About');

    expect(getByText('Projets').parentElement).toHaveTextContent('2');
    expect(getByText('Années de pratique').parentElement).toHaveTextContent('6');
  });

  test('hides the years of practice at zero', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-06-01T00:00:00Z'));

    const { render } = await load({
      sources: [project('a')],
      profile: { careerStart: '2026' },
    });
    const { queryByText } = render('About');

    expect(queryByText('Années de pratique')).toBeNull();
  });

  test('shows no figures at all when everything is zero', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-06-01T00:00:00Z'));

    const { render } = await load({ sources: [], profile: { careerStart: '2026' } });
    const { container } = render('About');

    expect(container.querySelector('dl')).toBeNull();
  });
});
