import { within } from '@solidjs/testing-library';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';

import type { ProjectSource } from '@/services/projects/project.types';

import {
  PUBLISHED_PROJECT,
  mockProfileTexts,
  mockProjectContent,
  unmockProjectContent,
} from '../helpers/project-fixtures';
import { WARM_UP_TIMEOUT, warmUp } from '../helpers/warm-up';

type Options = {
  sources?: readonly ProjectSource[];
  profile?: Record<string, unknown>;
  profileTexts?: Record<string, Record<string, unknown>>;
  skills?: Record<string, unknown>;
  locale?: string;
};

const TOOLS = {
  typescript: {
    name: 'TypeScript',
    category: { id: 'languages' },
    level: 'core',
    icon: '/logos/typescript.svg',
  },
  solid: {
    name: 'Solid',
    category: { id: 'frontend' },
    level: 'core',
    icon: '/logos/solid.svg',
  },
  vite: { name: 'Vite', category: { id: 'tools' }, level: 'practiced' },
  rust: {
    name: 'Rust',
    category: { id: 'languages' },
    level: 'learning',
    icon: '/logos/rust.svg',
  },
};

const PRACTICED_ONLY = { vite: TOOLS.vite };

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
  skills,
  locale = 'fr',
}: Options = {}) {
  vi.resetModules();
  mockProjectContent(sources);
  mockProfileTexts(profileTexts);

  if (skills !== undefined) {
    vi.doMock('@/content/skills', () => ({ SKILLS: skills }));
  }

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

beforeAll(
  () => warmUp(() => import('@/components'), () => import('../helpers/render-app')),
  WARM_UP_TIMEOUT,
);

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.doUnmock('@/content/profile');
  vi.doUnmock('@/content/skills');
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
    const { render } = await load({ sources: [], skills: TOOLS });
    const { getByRole } = render('SkillsOverview');
    const legend = getByRole('list', { name: 'Niveaux' });

    expect(legend).toHaveTextContent('Maîtrisé');
    expect(legend).toHaveTextContent('Pratiqué');
    expect(legend).toHaveTextContent('En apprentissage');
  });

  test('links a skill used by a project to the search for that skill, in its tile and in the toolbox', async () => {
    const { render } = await load({ sources: [project('a')], skills: TOOLS });
    const { getAllByRole } = render('SkillsOverview');
    const links = getAllByRole('link', { name: /TypeScript/ });

    expect(links).toHaveLength(2);

    for (const link of links) {
      expect(link.getAttribute('href')).toMatch(/\/projects\?q=skill(:|%3A)typescript$/);
    }
  });

  test('still lets the toolbox chip of a skill that no project uses be followed, and says there is no project', async () => {
    const { render } = await load({ sources: [], skills: TOOLS });
    const { getAllByRole } = render('SkillsOverview');
    const links = getAllByRole('link');

    expect(links.length).toBeGreaterThan(0);

    for (const link of links) {
      expect(link.getAttribute('href')).toMatch(/\/projects\?q=skill(:|%3A)/);
      expect(link).toHaveAttribute('title', "Aucun projet pour l'instant");
    }
  });

  test('shows the core skills as tiles with their category and their project count', async () => {
    const { render } = await load({ sources: [project('a')], skills: TOOLS });
    const { getByRole } = render('SkillsOverview');
    const tiles = within(getByRole('list', { name: 'Le socle' })).getAllByRole('listitem');

    expect(tiles).toHaveLength(2);
    expect(tiles[0]).toHaveTextContent('TypeScript');
    expect(tiles[0]).toHaveTextContent('Langages');
    expect(tiles[0]).toHaveTextContent('1 projet');
    expect(tiles[1]).toHaveTextContent('Solid');
    expect(tiles[1]).toHaveTextContent('Interfaces');
    expect(tiles[1]).not.toHaveTextContent('projet');
  });

  test('counts the projects of a core skill in the plural', async () => {
    const { render } = await load({
      sources: [project('a'), project('b')],
      skills: TOOLS,
    });
    const { getByRole } = render('SkillsOverview');

    expect(getByRole('list', { name: 'Le socle' })).toHaveTextContent('2 projets');
  });

  test('draws the logo of a skill in its tile and in the toolbox, hidden from assistive technology', async () => {
    const { render } = await load({ sources: [], skills: TOOLS });
    const { container } = render('SkillsOverview');
    const logos = [
      ...container.querySelectorAll('img[src="/logos/typescript.svg"]'),
    ];

    expect(logos).toHaveLength(2);

    for (const logo of logos) {
      expect(logo).toHaveAttribute('alt', '');
      expect(logo).toHaveAttribute('aria-hidden', 'true');
    }
  });

  test('leaves out the core block when no skill is core', async () => {
    const { render } = await load({ sources: [], skills: PRACTICED_ONLY });
    const { queryByRole } = render('SkillsOverview');

    expect(queryByRole('list', { name: 'Le socle' })).toBeNull();
    expect(queryByRole('heading', { name: 'Le socle' })).toBeNull();
  });

  test('shows what is being learned in its own block', async () => {
    const { render } = await load({ sources: [], skills: TOOLS });
    const { getByRole } = render('SkillsOverview');

    expect(getByRole('heading', { level: 3, name: 'En ce moment' })).toBeInTheDocument();
    expect(getByRole('list', { name: 'En ce moment' })).toHaveTextContent('Rust');
  });

  test('leaves out the learning block when nothing is being learned', async () => {
    const { render } = await load({ sources: [], skills: PRACTICED_ONLY });
    const { queryByRole } = render('SkillsOverview');

    expect(queryByRole('heading', { name: 'En ce moment' })).toBeNull();
  });

  test('lists every skill in the toolbox under the title of its category', async () => {
    const { render } = await load({ sources: [], skills: TOOLS });
    const { getByRole, getAllByRole } = render('SkillsOverview');

    expect(
      getByRole('heading', { level: 3, name: 'Toute la boîte à outils' }),
    ).toBeInTheDocument();
    expect(getAllByRole('heading', { level: 4 }).map((heading) => heading.textContent)).toEqual([
      'Langages',
      'Interfaces',
      'Outils',
    ]);
    expect(getByRole('list', { name: 'Langages' })).toHaveTextContent('TypeScript');
    expect(getByRole('list', { name: 'Langages' })).toHaveTextContent('Rust');
  });

  test('says the level of each tool to assistive technology as well', async () => {
    const { render } = await load({ sources: [project('a')], skills: TOOLS });
    const { getByRole } = render('SkillsOverview');

    expect(getByRole('link', { name: 'TypeScript, Maîtrisé' })).toBeInTheDocument();
    expect(getByRole('list', { name: 'Outils' })).toHaveTextContent('Vite, Pratiqué');
    expect(getByRole('list', { name: 'Langages' })).toHaveTextContent('Rust, En apprentissage');
  });

  test('speaks English when the language is English', async () => {
    const { render } = await load({ sources: [project('a')], skills: TOOLS, locale: 'en' });
    const { getByRole } = render('SkillsOverview');

    expect(getByRole('list', { name: 'The core' })).toHaveTextContent('1 project');
    expect(getByRole('heading', { name: 'Learning now' })).toBeInTheDocument();
    expect(getByRole('heading', { name: 'The full toolbox' })).toBeInTheDocument();
    expect(getByRole('link', { name: 'TypeScript, Confident' })).toBeInTheDocument();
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
