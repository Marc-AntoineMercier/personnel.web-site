import { afterEach, expect, test, vi } from 'vitest';

import { SKILLS } from '@/content/skills';
import {
  getSkillGroups,
  getSkillIcon,
  selectSkillGroups,
  selectSkillHighlights,
} from '@/services';

import {
  DRAFT_PROJECT,
  DRAFT_SKILL,
  PUBLISHED_PROJECT,
  PUBLISHED_SKILL,
  mockProjectContent,
  unmockProjectContent,
} from '../helpers/project-fixtures';

const categories = {
  languages: { fr: 'Langages', en: 'Languages' },
  tools: { fr: 'Outils', en: 'Tools' },
  empty: { fr: 'Vide', en: 'Empty' },
};
const skills = {
  ts: { name: 'TypeScript', category: 'languages', level: 'core' },
  js: { name: 'JavaScript', category: 'languages', level: 'practiced' },
  go: { name: 'Go', category: 'languages', level: 'practiced' },
  rust: { name: 'Rust', category: 'languages', level: 'learning' },
  vite: { name: 'Vite', category: 'tools', level: 'practiced' },
  ghost: { name: 'Ghost', category: 'nowhere', level: 'core' },
} as const;
const projects = [
  { slug: 'b', skills: ['ts', 'vite', 'go'] },
  { slug: 'a', skills: ['ts', 'ts', 'go'] },
  { slug: 'c', skills: ['js', 'unknown'] },
];
const loadFacade = async () => {
  vi.resetModules();
  return import('@/services/skills/skill');
};
const run = (locale = 'en') => selectSkillGroups({ skills, categories, projects, locale });

afterEach(() => {
  vi.unstubAllEnvs();
  vi.doUnmock('@/services/projects/project');
  unmockProjectContent();
  vi.resetModules();
});

test('groups follow the registry order and drop empty or unknown categories', () => {
  expect(run().map((group) => group.id)).toEqual(['languages', 'tools']);
});

test('orders by level, then project count, then name', () => {
  const group = run().find((entry) => entry.id === 'languages');
  expect(group?.skills.map((skill) => skill.id)).toEqual(['ts', 'go', 'js', 'rust']);
});

test('counts each project once per skill and lists slugs alphabetically', () => {
  const ts = run().flatMap((group) => group.skills).find((skill) => skill.id === 'ts');
  expect(ts).toMatchObject({ projectCount: 2, projects: ['a', 'b'] });
});

test('a skill without project has a count of zero', () => {
  const rust = run().flatMap((group) => group.skills).find((skill) => skill.id === 'rust');
  expect(rust).toMatchObject({ projectCount: 0, projects: [] });
});

test('localizes labels with fallback to French', () => {
  expect(run('en')[0]?.label).toBe('Languages');
  expect(run('es')[0]?.label).toBe('Langages');
});

test('counts nothing when there is no project', () => {
  const groups = selectSkillGroups({ skills, categories, projects: [], locale: 'fr' });
  expect(groups.flatMap((group) => group.skills).every((skill) => skill.projectCount === 0)).toBe(true);
});

test('an entry carries the icon of its skill, and none when the skill has none', () => {
  const icon = '/logos/ts.svg';
  const entries = selectSkillGroups({
    skills: { ...skills, ts: { ...skills.ts, icon } },
    categories,
    projects,
    locale: 'en',
  }).flatMap((group) => group.skills);

  expect(entries.find((skill) => skill.id === 'ts')?.icon).toEqual(icon);
  expect(entries.find((skill) => skill.id === 'js')).not.toHaveProperty('icon');
});

test('the highlights gather the core and the learning skills with the label of their category', () => {
  const highlights = selectSkillHighlights(run('en'));

  expect(highlights.core.map((skill) => [skill.id, skill.category])).toEqual([
    ['ts', 'Languages'],
  ]);
  expect(highlights.learning.map((skill) => [skill.id, skill.category])).toEqual([
    ['rust', 'Languages'],
  ]);
});

test('the highlights put the most used skill first across the categories, then the names', () => {
  const groups = selectSkillGroups({
    skills: {
      ...skills,
      vite: { name: 'Vite', category: 'tools', level: 'core' },
      zeta: { name: 'Zeta', category: 'tools', level: 'core' },
      alpha: { name: 'Alpha', category: 'tools', level: 'core' },
    },
    categories,
    projects,
    locale: 'en',
  });

  expect(selectSkillHighlights(groups).core.map((skill) => skill.id)).toEqual([
    'ts',
    'vite',
    'alpha',
    'zeta',
  ]);
});

test('the highlights are empty when no skill is core or learning', () => {
  const groups = selectSkillGroups({
    skills: { go: skills.go, vite: skills.vite },
    categories,
    projects,
    locale: 'en',
  });

  expect(selectSkillHighlights(groups)).toEqual({ core: [], learning: [] });
});

test('the facade gives the icon of a skill, and nothing for an unknown id', () => {
  expect(getSkillIcon('typescript')).toEqual(SKILLS.typescript.icon);
  expect(getSkillIcon('typescript')).toBeTruthy();
  expect(getSkillIcon('nope')).toBeUndefined();
});

test('the facade returns groups whose counts match the visible projects', () => {
  const total = getSkillGroups('fr').flatMap((group) => group.skills);
  for (const skill of total) expect(skill.projectCount).toBe(skill.projects.length);
});

test('the facade never counts a draft project in production', async () => {
  vi.stubEnv('DEV', false);
  mockProjectContent([DRAFT_PROJECT, PUBLISHED_PROJECT]);
  const facade = await loadFacade();
  const entries = facade.getSkillGroups('fr').flatMap((group) => group.skills);

  expect(entries.find((skill) => skill.id === PUBLISHED_SKILL)).toMatchObject({
    projectCount: 1,
    projects: [PUBLISHED_PROJECT.slug],
  });
  expect(entries.find((skill) => skill.id === DRAFT_SKILL)).toMatchObject({
    projectCount: 0,
    projects: [],
  });
  expect(entries.flatMap((skill) => skill.projects)).not.toContain(DRAFT_PROJECT.slug);
});

test('the facade counts exactly the sources returned by the visible projects', async () => {
  const [first = ''] = Object.keys(SKILLS);
  vi.doMock('@/services/projects/project', () => ({
    getVisibleProjectSources: () => [{ slug: 'only-one', skills: [first] }],
  }));
  const facade = await loadFacade();
  const entries = facade.getSkillGroups('fr').flatMap((group) => group.skills);

  expect(entries.find((skill) => skill.id === first)).toMatchObject({
    projectCount: 1,
    projects: ['only-one'],
  });
  expect(
    entries.filter((skill) => skill.id !== first).every((skill) => skill.projectCount === 0),
  ).toBe(true);
});
