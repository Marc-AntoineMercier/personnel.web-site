import { afterEach, expect, test, vi } from 'vitest';

import { SKILLS } from '@/content/skills';
import { LOCALES } from '@/contexts/i18n/i18n.locales';
import {
  getSkillGroups,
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
import { fakeTexts } from '../helpers/texts';

const categories = ['languages', 'tools', 'empty'];
const texts = fakeTexts({
  'content.skillCategories.languages': 'Languages',
  'content.skillCategories.tools': 'Tools',
  'content.skillCategories.empty': 'Empty',
});
const skills = {
  ts: { name: 'TypeScript', category: { id: 'languages' }, level: 'core' },
  js: { name: 'JavaScript', category: { id: 'languages' }, level: 'practiced' },
  go: { name: 'Go', category: { id: 'languages' }, level: 'practiced' },
  rust: { name: 'Rust', category: { id: 'languages' }, level: 'learning' },
  vite: { name: 'Vite', category: { id: 'tools' }, level: 'practiced' },
  ghost: { name: 'Ghost', category: { id: 'nowhere' }, level: 'core' },
} as const;
const using = (...ids: string[]) => ids.map((id) => ({ id }));
const projects = [
  { slug: 'b', skills: using('ts', 'vite', 'go') },
  { slug: 'a', skills: using('ts', 'ts', 'go') },
  { slug: 'c', skills: using('js', 'unknown') },
];
const loadFacade = async () => {
  vi.resetModules();
  return import('@/services/skills/skill');
};
const run = () => selectSkillGroups({ skills, categories, projects, texts });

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

test('labels each group with the text of its category', () => {
  expect(run().map((group) => group.label)).toEqual(['Languages', 'Tools']);
});

test('counts nothing when there is no project', () => {
  const groups = selectSkillGroups({ skills, categories, projects: [], texts });
  expect(groups.flatMap((group) => group.skills).every((skill) => skill.projectCount === 0)).toBe(true);
});

test('an entry carries the icon of its skill, and none when the skill has none', () => {
  const icon = '/logos/ts.svg';
  const entries = selectSkillGroups({
    skills: { ...skills, ts: { ...skills.ts, icon } },
    categories,
    projects,
    texts,
  }).flatMap((group) => group.skills);

  expect(entries.find((skill) => skill.id === 'ts')?.icon).toEqual(icon);
  expect(entries.find((skill) => skill.id === 'js')).not.toHaveProperty('icon');
});

test('the highlights gather the core and the learning skills with the label of their category', () => {
  const highlights = selectSkillHighlights(run());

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
      vite: { name: 'Vite', category: { id: 'tools' }, level: 'core' },
      zeta: { name: 'Zeta', category: { id: 'tools' }, level: 'core' },
      alpha: { name: 'Alpha', category: { id: 'tools' }, level: 'core' },
    },
    categories,
    projects,
    texts,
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
    texts,
  });

  expect(selectSkillHighlights(groups)).toEqual({ core: [], learning: [] });
});


test('the facade returns groups whose counts match the visible projects', () => {
  const total = getSkillGroups('fr').flatMap((group) => group.skills);
  for (const skill of total) expect(skill.projectCount).toBe(skill.projects.length);
});

test.each(['fr', 'en'])('the facade labels the groups with the dictionary in %s', (locale) => {
  const written = LOCALES[locale]?.content.skillCategories as Record<string, string>;

  for (const group of getSkillGroups(locale)) expect(group.label).toBe(written[group.id]);
});

test('the facade never counts a draft project in production', async () => {
  vi.stubEnv('DEV', false);
  mockProjectContent([DRAFT_PROJECT, PUBLISHED_PROJECT]);
  const facade = await loadFacade();
  const entries = facade.getSkillGroups('fr').flatMap((group) => group.skills);

  expect(entries.find((skill) => skill.id === PUBLISHED_SKILL.id)).toMatchObject({
    projectCount: 1,
    projects: [PUBLISHED_PROJECT.slug],
  });
  expect(entries.find((skill) => skill.id === DRAFT_SKILL.id)).toMatchObject({
    projectCount: 0,
    projects: [],
  });
  expect(entries.flatMap((skill) => skill.projects)).not.toContain(DRAFT_PROJECT.slug);
});

test('the facade counts exactly the sources returned by the visible projects', async () => {
  const [first = ''] = Object.keys(SKILLS);
  vi.doMock('@/services/projects/project', () => ({
    getVisibleProjectSources: () => [{ slug: 'only-one', skills: [{ id: first }] }],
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

test('every skill carries the id it is filed under', () => {
  for (const [key, skill] of Object.entries(SKILLS)) expect(skill.id).toBe(key);
});
