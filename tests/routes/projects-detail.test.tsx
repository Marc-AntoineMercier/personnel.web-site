import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

import type { ProjectSource } from '@/services/projects/project.types';

import {
  PUBLISHED_CATEGORY,
  PUBLISHED_SKILL,
  mockProjectContent,
  sameTexts,
  unmockProjectContent,
  type FixtureTexts,
} from '../helpers/project-fixtures';
import { WARM_UP_TIMEOUT, warmUp } from '../helpers/warm-up';

const params = vi.hoisted(() => ({ slug: 'alpha' }));

vi.mock('@solidjs/router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@solidjs/router')>()),
  useParams: () => params,
}));

vi.setConfig({ testTimeout: 15_000 });

const FULL: ProjectSource = {
  slug: 'alpha',
  category: PUBLISHED_CATEGORY,
  skills: [PUBLISHED_SKILL],
  links: [{ kind: 'source', href: 'https://example.com/alpha' }],
  period: { from: '2026-01', to: '2026-03' },
};

const BARE: ProjectSource = {
  slug: 'bare',
  category: PUBLISHED_CATEGORY,
  skills: [PUBLISHED_SKILL],
  links: [],
  period: { from: '2026-01' },
};

const TEXTS: Record<string, FixtureTexts> = {
  alpha: {
    fr: {
      title: 'Alpha',
      summary: 'Le résumé.',
      role: 'Rôle test',
      details: ['Détail en français', 'Second paragraphe'],
    },
    en: {
      title: 'Alpha EN',
      summary: 'The summary.',
      role: 'Test role',
      details: ['Detail in English', 'Second paragraph'],
    },
  },
  bare: sameTexts({ title: 'Bare', summary: 'Sans rôle.' }),
};

async function setup(slug: string, locale = 'fr') {
  params.slug = slug;
  vi.resetModules();
  mockProjectContent([FULL, BARE], TEXTS);

  const { renderApp } = await import('../helpers/render-app');
  const { default: ProjectPage } = await import('@/routes/projects/[slug]');
  const { Loading } = await import('solid-js');

  return renderApp(
    () => (
      <Loading fallback={<p>loading</p>}>
        <ProjectPage />
      </Loading>
    ),
    locale,
  );
}

beforeAll(
  () => warmUp(() => import('../helpers/render-app'), () => import('@/routes/projects/[slug]')),
  WARM_UP_TIMEOUT,
);

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  unmockProjectContent();
  vi.resetModules();
});

describe('<ProjectPage />', () => {
  test('shows the title, the summary and the details', async () => {
    const { findByRole, getByText } = await setup('alpha');

    expect(await findByRole('heading', { level: 1, name: 'Alpha' })).toBeInTheDocument();
    expect(getByText('Le résumé.')).toBeInTheDocument();
    expect(getByText('Détail en français')).toBeInTheDocument();
    expect(getByText('Second paragraphe').tagName).toBe('P');
  });

  test('shows the role, the period and the category', async () => {
    const { findByRole, container } = await setup('alpha');

    await findByRole('heading', { level: 1 });

    expect(container).toHaveTextContent('Rôle test');
    expect(container).toHaveTextContent('janv. 2026 – mars 2026');
  });

  test('links each skill to the search for that skill', async () => {
    const { findByRole, container } = await setup('alpha');

    await findByRole('heading', { level: 1 });

    const link = container.querySelector(`a[href*="skill%3A${PUBLISHED_SKILL}"], a[href*="skill:${PUBLISHED_SKILL}"]`);

    expect(link).not.toBeNull();
    expect(link?.getAttribute('href')).toMatch(/\/projects\?q=/);
  });

  test('opens external links in a new tab', async () => {
    const { findByRole } = await setup('alpha');

    expect(await findByRole('link', { name: 'Code source' })).toHaveAttribute('target', '_blank');
  });

  test('leaves out the role, the links and the details a project does not have', async () => {
    const { findByRole, container, queryByText } = await setup('bare');

    await findByRole('heading', { level: 1, name: 'Bare' });

    expect(queryByText('Rôle')).toBeNull();
    expect(queryByText('Liens')).toBeNull();
    expect(container.querySelector('.prose')).toBeNull();
  });

  test('follows the language of the site', async () => {
    const { findByRole, getByText } = await setup('alpha', 'en');

    expect(await findByRole('heading', { level: 1, name: 'Alpha EN' })).toBeInTheDocument();
    expect(getByText('Detail in English')).toBeInTheDocument();
    expect(getByText('The summary.')).toBeInTheDocument();
  });

  test('says the project is not found for an unknown slug, and links back', async () => {
    const { findByRole } = await setup('nope');

    expect(await findByRole('heading', { level: 1, name: 'Projet introuvable' })).toBeInTheDocument();
    expect(await findByRole('link', { name: /Tous les projets/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/\/projects$/),
    );
  });
});
