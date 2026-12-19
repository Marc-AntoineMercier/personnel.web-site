import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import type { ProjectSource } from '@/services/projects/project.types';

import {
  PUBLISHED_CATEGORY,
  PUBLISHED_SKILL,
  mockProjectContent,
  unmockProjectContent,
} from '../helpers/project-fixtures';

vi.setConfig({ testTimeout: 15_000 });

const both = (text: string) => ({ fr: text, en: text });

function source(slug: string, title: string): ProjectSource {
  return {
    slug,
    title: both(title),
    summary: both(`Résumé de ${title}`),
    category: PUBLISHED_CATEGORY,
    skills: [PUBLISHED_SKILL],
    links: [],
    period: { from: '2026-01' },
  };
}

async function setup(sources: readonly ProjectSource[], locale = 'fr') {
  vi.resetModules();
  mockProjectContent(sources);

  const { renderApp } = await import('../helpers/render-app');
  const { default: Projects } = await import('@/routes/projects/index');

  return renderApp(() => <Projects />, locale);
}

beforeEach(() => {
  vi.resetModules();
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
