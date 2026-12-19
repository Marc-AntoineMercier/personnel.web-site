import { expect, expectTypeOf, test } from 'vitest';

import { PROJECT_CATEGORIES, SKILL_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import {
  missingLocales,
  readProjectSources,
  SKILL_LEVELS,
  type ProjectDefinition,
  type SkillDefinition,
} from '@/services';

test.each([
  ['project', PROJECT_CATEGORIES],
  ['skill', SKILL_CATEGORIES],
])('%s categories have every locale', (_, registry) => {
  for (const label of Object.values(registry)) expect(missingLocales(label)).toEqual([]);
});

test('every skill has a name, a known category and a known level', () => {
  for (const skill of Object.values(SKILLS)) {
    expect(skill.name).not.toBe('');
    expect(Object.keys(SKILL_CATEGORIES)).toContain(skill.category);
    expect(SKILL_LEVELS).toContain(skill.level);
  }
});

test('an unknown skill category is rejected by the type', () => {
  expectTypeOf<{ category: 'nope' }>().not.toExtend<Pick<SkillDefinition, 'category'>>();
});

test('the real project files are valid', () => {
  expect(() => readProjectSources()).not.toThrow();
});

test('demo projects are drafts', () => {
  for (const source of readProjectSources()) {
    if (source.slug.startsWith('exemple-')) expect(source.draft).toBe(true);
  }
});

test('a project with an unknown skill or category is rejected by the type', () => {
  expectTypeOf<{ skills: ['nope'] }>().not.toExtend<Pick<ProjectDefinition, 'skills'>>();
  expectTypeOf<{ category: 'nope' }>().not.toExtend<Pick<ProjectDefinition, 'category'>>();
});
