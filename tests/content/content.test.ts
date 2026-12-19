import { expect, expectTypeOf, test } from 'vitest';

import { PROJECT_CATEGORIES, SKILL_CATEGORIES } from '@/content/categories';
import { PROFILE } from '@/content/profile';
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

test('every skill that has an icon gives the address of an SVG logo', () => {
  for (const skill of Object.values(SKILLS)) {
    if (skill.icon !== undefined) expect(skill.icon).toMatch(/\.svg$|^data:image\/svg\+xml/);
  }
});

test('an unknown skill category is rejected by the type', () => {
  expectTypeOf<{ category: 'nope' }>().not.toExtend<Pick<SkillDefinition, 'category'>>();
});

test('the real project files are valid', () => {
  expect(() => readProjectSources()).not.toThrow();
});

test('every example project names a title and a summary in each locale', () => {
  for (const source of readProjectSources()) {
    expect(missingLocales(source.title)).toEqual([]);
    expect(missingLocales(source.summary)).toEqual([]);
  }
});

test('a project with an unknown skill or category is rejected by the type', () => {
  expectTypeOf<{ skills: ['nope'] }>().not.toExtend<Pick<ProjectDefinition, 'skills'>>();
  expectTypeOf<{ category: 'nope' }>().not.toExtend<Pick<ProjectDefinition, 'category'>>();
});

test('the profile is complete in every locale and well formed', () => {
  const { roles, headline, bio, quote, availability, contact, careerStart } = PROFILE;
  for (const value of [roles, headline, bio, availability.label, ...(quote ? [quote] : []), ...contact.channels.map((c) => c.label)]) {
    expect(missingLocales(value)).toEqual([]);
  }
  expect(roles.fr.length).toBeGreaterThan(0);
  expect(roles.en.length).toBeGreaterThan(0);
  expect(bio.fr.length).toBeGreaterThan(0);
  expect(bio.en.length).toBeGreaterThan(0);
  expect(careerStart).toMatch(/^\d{4}$/);
  expect(contact.email).toContain('@');
  for (const channel of contact.channels) expect(channel.href).toMatch(/^(https:\/\/|mailto:)/);
});
