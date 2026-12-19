import { describe, expect, test } from 'vitest';

import { ProjectCard } from '@/components';
import { SKILLS } from '@/content/skills';
import type { Project } from '@/services/projects/project.types';

import { renderApp } from '../helpers/render-app';

const [skillId, skill] = Object.entries(SKILLS)[0]!;

const PROJECT: Project = {
  slug: 'alpha',
  title: 'Alpha',
  summary: 'Le résumé de alpha.',
  category: 'web',
  skills: [skillId],
  links: [],
  period: { from: '2026-01', to: '2026-03' },
  ongoing: false,
  featured: false,
  draft: false,
};

describe('<ProjectCard />', () => {
  test('is a single link to the project page, named by the title', () => {
    const { getByRole } = renderApp(() => <ProjectCard project={PROJECT} />);

    const link = getByRole('link', { name: /Alpha/ });

    expect(link).toHaveAttribute('href', expect.stringMatching(/\/projects\/alpha$/));
    expect(link).toHaveAttribute('data-cursor', 'frame');
  });

  test('shows the logo of a skill that has one', () => {
    const { getByRole } = renderApp(() => <ProjectCard project={PROJECT} />);
    const path = getByRole('link', { name: /Alpha/ }).querySelector('svg path');

    expect(skill.icon).toBeDefined();
    expect(path).toHaveAttribute('d', skill.icon?.path);
  });

  test('shows the summary, the category and the skills', () => {
    const { getByRole } = renderApp(() => <ProjectCard project={PROJECT} />);
    const link = getByRole('link', { name: /Alpha/ });

    expect(link).toHaveTextContent('Le résumé de alpha.');
    expect(link).toHaveTextContent('Web');
    expect(link).toHaveTextContent(skill.name);
  });

  test('shows the period of a finished project', () => {
    const { getByRole } = renderApp(() => <ProjectCard project={PROJECT} />);

    expect(getByRole('link')).toHaveTextContent('janv. 2026 – mars 2026');
  });

  test('says "en cours" for a project that is still going', () => {
    const ongoing = { ...PROJECT, period: { from: '2026-12' }, ongoing: true };
    const { getByRole } = renderApp(() => <ProjectCard project={ongoing} />);

    expect(getByRole('link')).toHaveTextContent('déc. 2026 – en cours');
  });

  test('follows the language of the site', () => {
    const { getByRole } = renderApp(
      () => <ProjectCard project={{ ...PROJECT, category: 'games' }} />,
      'en',
    );

    expect(getByRole('link')).toHaveTextContent('Games');
    expect(getByRole('link')).toHaveTextContent('Jan 2026 – Mar 2026');
  });
});
