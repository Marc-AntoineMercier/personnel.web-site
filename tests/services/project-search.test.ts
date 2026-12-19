import { describe, expect, test } from 'vitest';

import {
  searchProjects,
  type SearchContext,
} from '@/services/projects/project.search';
import type { Project } from '@/services/projects/project.types';

function project(overrides: Partial<Project> & Pick<Project, 'slug' | 'title'>): Project {
  return {
    summary: '',
    category: 'web',
    skills: [],
    links: [],
    period: { from: '2026-01', to: '2026-02' },
    ongoing: false,
    featured: false,
    draft: false,
    ...overrides,
  };
}

const ALPHA = project({
  slug: 'alpha',
  title: 'Alpha',
  summary: 'Un site web',
  role: 'Développeur',
  category: 'web',
  skills: ['solid', 'ts'],
  period: { from: '2026-12' },
  ongoing: true,
  featured: true,
});

const BETA = project({
  slug: 'beta',
  title: 'Bêta',
  summary: 'API rapide',
  category: 'api',
  skills: ['ts'],
  period: { from: '2024-01', to: '2024-06' },
});

const GAMMA = project({
  slug: 'gamma',
  title: 'Gamma',
  summary: 'Jeu',
  category: 'mobile',
  skills: ['tailwind'],
  period: { from: '2025-03', to: '2025-09' },
});

const PROJECTS = [ALPHA, BETA, GAMMA];

const CONTEXT: SearchContext = {
  skills: {
    solid: { name: 'Solid', level: 'practiced' },
    ts: { name: 'TypeScript', level: 'core' },
    tailwind: { name: 'Tailwind CSS', level: 'learning' },
  },
  categories: { web: 'Web', api: 'API', mobile: 'Mobile' },
};

const NOW = new Date('2026-12-19T00:00:00Z');

function slugs(query: string, now: Date = NOW) {
  return searchProjects(PROJECTS, query, CONTEXT, now).map((item) => item.slug);
}

describe('searchProjects with free words', () => {
  test('gives every project, in order, for an empty or blank query', () => {
    expect(slugs('')).toEqual(['alpha', 'beta', 'gamma']);
    expect(slugs('   ')).toEqual(['alpha', 'beta', 'gamma']);
  });

  test('ignores accents and case', () => {
    expect(slugs('beta')).toEqual(['beta']);
    expect(slugs('API RAPIDE')).toEqual(['beta']);
    expect(slugs('developpeur')).toEqual(['alpha']);
  });

  test('wants every word to be found', () => {
    expect(slugs('site web')).toEqual(['alpha']);
    expect(slugs('site api')).toEqual([]);
  });

  test('also looks in the names of the skills and in the category', () => {
    expect(slugs('typescript')).toEqual(['alpha', 'beta']);
    expect(slugs('mobile')).toEqual(['gamma']);
  });

  test('takes a quoted expression as a whole', () => {
    expect(slugs('"un site"')).toEqual(['alpha']);
    expect(slugs('"site un"')).toEqual([]);
  });

  test('takes an unknown qualifier as a free word', () => {
    expect(slugs('truc:x')).toEqual([]);
  });
});

describe('searchProjects with qualifiers', () => {
  test('category: matches the id or the label, whatever the case', () => {
    expect(slugs('category:web')).toEqual(['alpha']);
    expect(slugs('category:API')).toEqual(['beta']);
    expect(slugs('category:nope')).toEqual([]);
  });

  test('category: accepts a list as an "or"', () => {
    expect(slugs('category:web,api')).toEqual(['alpha', 'beta']);
  });

  test('skill: matches the id, the name or the name with dashes', () => {
    expect(slugs('skill:ts')).toEqual(['alpha', 'beta']);
    expect(slugs('skill:typescript')).toEqual(['alpha', 'beta']);
    expect(slugs('skill:"tailwind css"')).toEqual(['gamma']);
    expect(slugs('skill:tailwind-css')).toEqual(['gamma']);
  });

  test('skill: wants every repeated qualifier, and accepts a list as an "or"', () => {
    expect(slugs('skill:solid skill:ts')).toEqual(['alpha']);
    expect(slugs('skill:solid skill:tailwind')).toEqual([]);
    expect(slugs('skill:solid,tailwind')).toEqual(['alpha', 'gamma']);
  });

  test('level: finds the projects that use a skill of that level', () => {
    expect(slugs('level:core')).toEqual(['alpha', 'beta']);
    expect(slugs('level:learning')).toEqual(['gamma']);
    expect(slugs('level:core,learning')).toEqual(['alpha', 'beta', 'gamma']);
    expect(slugs('level:nope')).toEqual([]);
  });

  test('is: finds the featured and the ongoing projects', () => {
    expect(slugs('is:featured')).toEqual(['alpha']);
    expect(slugs('is:ongoing')).toEqual(['alpha']);
    expect(slugs('is:featured is:ongoing')).toEqual(['alpha']);
    expect(slugs('is:featured,ongoing')).toEqual(['alpha']);
    expect(slugs('is:nope')).toEqual([]);
  });

  test('year: finds the projects whose period covers the year', () => {
    expect(slugs('year:2024')).toEqual(['beta']);
    expect(slugs('year:2025')).toEqual(['gamma']);
    expect(slugs('year:2026')).toEqual(['alpha']);
  });

  test('year: accepts a range, even written backwards', () => {
    expect(slugs('year:2024..2025')).toEqual(['beta', 'gamma']);
    expect(slugs('year:2025..2024')).toEqual(['beta', 'gamma']);
  });

  test('year: lets an ongoing project run up to the current year', () => {
    expect(slugs('year:2027', NOW)).toEqual([]);
    expect(slugs('year:2027', new Date('2027-06-01T00:00:00Z'))).toEqual(['alpha']);
  });

  test('year: finds nothing for a value that is not a year', () => {
    expect(slugs('year:abc')).toEqual([]);
    expect(slugs('year:2024..')).toEqual([]);
  });

  test('a minus excludes the projects that match', () => {
    expect(slugs('-category:web')).toEqual(['beta', 'gamma']);
    expect(slugs('-skill:ts')).toEqual(['gamma']);
    expect(slugs('-skill:solid,tailwind')).toEqual(['beta']);
  });

  test('ignores a qualifier that has no value yet', () => {
    expect(slugs('skill:')).toEqual(['alpha', 'beta', 'gamma']);
  });

  test('combines words and qualifiers', () => {
    expect(slugs('site skill:ts')).toEqual(['alpha']);
    expect(slugs('api skill:solid')).toEqual([]);
  });

  test('says nothing about a skill or a category the context does not know', () => {
    const odd = project({ slug: 'odd', title: 'Odd', category: 'zzz', skills: ['zzz'] });

    expect(
      searchProjects([odd], 'zzz', CONTEXT, NOW).map((item) => item.slug),
    ).toEqual(['odd']);
    expect(searchProjects([odd], 'level:core', CONTEXT, NOW)).toEqual([]);
  });
});
