import { describe, expect, test } from 'vitest';

import { projectFacets } from '@/services/projects/project.facets';

import {
  CONTEXT,
  LABELS,
  NOW,
  PROJECTS,
  project,
} from '../helpers/search-fixtures';

const FACETS = projectFacets(PROJECTS, CONTEXT, LABELS, NOW);

describe('projectFacets', () => {
  test('counts the projects of each category, ordered by count then label', () => {
    expect(FACETS.categories).toEqual([
      { id: 'api', label: 'API', count: 1 },
      { id: 'mobile', label: 'Mobile', count: 1 },
      { id: 'web', label: 'Web', count: 1 },
    ]);
  });

  test('counts the projects of each skill, strongest level first', () => {
    expect(FACETS.skills).toEqual([
      { id: 'ts', label: 'TypeScript', count: 2, level: 'core' },
      { id: 'solid', label: 'Solid', count: 1, level: 'practiced' },
      { id: 'tailwind', label: 'Tailwind CSS', count: 1, level: 'learning' },
    ]);
  });

  test('counts the projects that use a skill of each level', () => {
    expect(FACETS.levels).toEqual([
      { id: 'core', label: 'Maîtrisé', count: 2 },
      { id: 'practiced', label: 'Pratiqué', count: 1 },
      { id: 'learning', label: 'En apprentissage', count: 1 },
    ]);
  });

  test('counts the featured and the ongoing projects', () => {
    expect(FACETS.statuses).toEqual([
      { id: 'featured', label: 'À la une', count: 1 },
      { id: 'ongoing', label: 'En cours', count: 1 },
    ]);
  });

  test('lists the years the projects cover, latest first', () => {
    expect(FACETS.years).toEqual([
      { id: '2026', label: '2026', count: 1 },
      { id: '2025', label: '2025', count: 1 },
      { id: '2024', label: '2024', count: 1 },
    ]);
  });

  test('leaves out the options no project matches', () => {
    const facets = projectFacets(
      [project({ slug: 'a', title: 'A', skills: ['ts'] })],
      {
        skills: {
          ...CONTEXT.skills,
          unused: { name: 'Unused', level: 'learning' },
        },
        categories: { ...CONTEXT.categories, empty: 'Empty' },
      },
      LABELS,
      NOW,
    );

    expect(facets.skills.map((item) => item.id)).toEqual(['ts']);
    expect(facets.categories.map((item) => item.id)).toEqual(['web']);
    expect(facets.levels.map((item) => item.id)).toEqual(['core']);
    expect(facets.statuses).toEqual([]);
  });

  test('is empty when there is no project', () => {
    expect(projectFacets([], CONTEXT, LABELS, NOW)).toEqual({
      categories: [],
      skills: [],
      levels: [],
      statuses: [],
      years: [],
    });
  });
});
