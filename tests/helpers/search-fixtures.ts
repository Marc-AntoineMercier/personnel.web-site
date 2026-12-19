import type { SearchContext } from '@/services/projects/project.search';
import type { Project } from '@/services/projects/project.types';

export function project(overrides: Partial<Project> & Pick<Project, 'slug' | 'title'>): Project {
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

export const PROJECTS = [ALPHA, BETA, GAMMA];

export const CONTEXT: SearchContext = {
  skills: {
    solid: { name: 'Solid', level: 'practiced' },
    ts: { name: 'TypeScript', level: 'core' },
    tailwind: { name: 'Tailwind CSS', level: 'learning' },
  },
  categories: { web: 'Web', api: 'API', mobile: 'Mobile' },
};

export const NOW = new Date('2026-12-19T00:00:00Z');

export const LABELS = {
  levels: {
    core: 'Maîtrisé',
    practiced: 'Pratiqué',
    learning: 'En apprentissage',
  },
  statuses: { featured: 'À la une', ongoing: 'En cours' },
} as const;
