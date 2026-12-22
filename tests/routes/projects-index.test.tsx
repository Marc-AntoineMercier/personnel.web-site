import { fireEvent } from '@solidjs/testing-library';
import { flush } from 'solid-js';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

import type { ProjectCategory } from '@/content/categories';
import type { ProjectSource } from '@/services/projects/project.types';

import {
  DRAFT_CATEGORY,
  PUBLISHED_CATEGORY,
  PUBLISHED_SKILL,
  mockProjectContent,
  sameTexts,
  unmockProjectContent,
  type FixtureTexts,
} from '../helpers/project-fixtures';
import { WARM_UP_TIMEOUT, warmUp } from '../helpers/warm-up';

const search = vi.hoisted(() => ({
  params: {} as Record<string, string | string[] | undefined>,
  set: vi.fn(),
}));

vi.mock('@solidjs/router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@solidjs/router')>()),
  useSearchParams: () => [search.params, search.set],
}));

const texts: Record<string, FixtureTexts> = {};

function source(
  slug: string,
  title: string,
  category: ProjectCategory = PUBLISHED_CATEGORY,
): ProjectSource {
  texts[slug] = sameTexts({ title, summary: `Résumé de ${title}` });

  return {
    slug,
    category,
    skills: [PUBLISHED_SKILL],
    links: [],
    period: { from: '2026-01' },
  };
}

async function setup(sources: readonly ProjectSource[], locale = 'fr') {
  vi.resetModules();
  mockProjectContent(sources, texts);

  const { renderApp } = await import('../helpers/render-app');
  const { default: Projects } = await import('@/routes/projects/index');

  return renderApp(() => <Projects />, locale);
}

beforeAll(
  () => warmUp(() => import('../helpers/render-app'), () => import('@/routes/projects/index')),
  WARM_UP_TIMEOUT,
);

beforeEach(() => {
  vi.resetModules();
  search.params = {};
  search.set.mockClear();
});

afterEach(() => {
  unmockProjectContent();
  vi.resetModules();
});

describe('<Projects />', () => {
  test('has a level one heading named after the page', async () => {
    const { getByRole } = await setup([source('alpha', 'Alpha')]);

    expect(getByRole('heading', { level: 1 })).toHaveTextContent('Projets');
  });

  test('lists every published project as a link to its page', async () => {
    const { getAllByRole } = await setup([
      source('alpha', 'Alpha'),
      source('beta', 'Beta'),
    ]);

    const hrefs = getAllByRole('link').map((link) => link.getAttribute('href'));

    expect(hrefs).toEqual([
      expect.stringMatching(/\/projects\/alpha$/),
      expect.stringMatching(/\/projects\/beta$/),
    ]);
  });

  test('says so when there is no project yet', async () => {
    const { getByText, queryAllByRole } = await setup([]);

    expect(getByText('Aucun projet pour le moment.')).toBeInTheDocument();
    expect(queryAllByRole('link')).toHaveLength(0);
  });

  test('is written in the language of the site', async () => {
    const { getByRole } = await setup([source('alpha', 'Alpha')], 'en');

    expect(getByRole('heading', { level: 1 })).toHaveTextContent('Projects');
  });
});

describe('<Projects /> search', () => {
  const projects = [
    source('alpha', 'Alpha'),
    source('beta', 'Beta', DRAFT_CATEGORY),
  ];

  test('offers a search field above the projects', async () => {
    const { getByRole } = await setup(projects);

    expect(getByRole('combobox', { name: 'Rechercher un projet' })).toHaveValue('');
    expect(getByRole('status')).toHaveTextContent('2 projets');
  });

  test('starts from the q parameter of the address', async () => {
    search.params = { q: `category:${DRAFT_CATEGORY.id}` };

    const { getByRole, queryByRole } = await setup(projects);

    expect(getByRole('combobox')).toHaveValue(`category:${DRAFT_CATEGORY.id}`);
    expect(getByRole('link', { name: /Beta/ })).toBeInTheDocument();
    expect(queryByRole('link', { name: /Alpha/ })).toBeNull();
  });

  test('takes the first one when the q parameter is repeated', async () => {
    search.params = { q: ['beta', 'alpha'] };

    const { getByRole } = await setup(projects);

    expect(getByRole('combobox')).toHaveValue('beta');
  });

  test('writes the query in the address without adding a history entry', async () => {
    const { getByRole } = await setup(projects);
    const input = getByRole('combobox') as HTMLInputElement;

    input.focus();
    input.value = 'alpha';
    input.setSelectionRange(5, 5);
    fireEvent.input(input);
    flush();

    expect(search.set).toHaveBeenLastCalledWith({ q: 'alpha' }, { replace: true });
    expect(getByRole('status')).toHaveTextContent('1 projet');
  });

  test('empties the q parameter when the search is cleared', async () => {
    search.params = { q: 'alpha' };

    const { getByRole } = await setup(projects);

    fireEvent.click(getByRole('button', { name: 'Tout effacer' }));
    flush();

    expect(search.set).toHaveBeenLastCalledWith({ q: '' }, { replace: true });
    expect(getByRole('combobox')).toHaveValue('');
  });
});
