import { expect, test } from 'vitest';

import { getSkillGroups, selectSkillGroups } from '@/services';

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
const run = (locale = 'en') => selectSkillGroups({ skills, categories, projects, locale });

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

test('the facade returns groups whose counts match the visible projects', () => {
  const total = getSkillGroups('fr').flatMap((group) => group.skills);
  for (const skill of total) expect(skill.projectCount).toBe(skill.projects.length);
});
