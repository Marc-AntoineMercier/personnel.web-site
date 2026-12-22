import { expect, expectTypeOf, test } from 'vitest';

import { PROJECT_CATEGORIES, SKILL_CATEGORIES } from '@/content/categories';
import { PROFILE } from '@/content/profile';
import { SKILLS } from '@/content/skills';
import { LOCALES } from '@/contexts/i18n/i18n.locales';
import { textsFor } from '@/contexts/i18n/i18n.translate';
import {
  LINK_KINDS,
  profileKey,
  readProjectSources,
  SKILL_LEVELS,
  type ProjectDefinition,
  type SkillDefinition,
} from '@/services';

const LOCALE_CODES = Object.keys(LOCALES);

test.each([
  ['projectCategories', PROJECT_CATEGORIES],
  ['skillCategories', SKILL_CATEGORIES],
] as const)('every locale labels every %s and nothing else', (name, categories) => {
  const ids = Object.keys(categories);

  for (const code of LOCALE_CODES) {
    const labels = LOCALES[code]!.content[name] as Record<string, string>;

    expect(Object.keys(labels).sort()).toEqual(ids.sort());
    for (const label of Object.values(labels)) expect(label.trim()).not.toBe('');
  }
});

test('every locale names every kind of link', () => {
  for (const code of LOCALE_CODES) {
    const labels = LOCALES[code]!.content.links as Record<string, string>;

    expect(Object.keys(labels).sort()).toEqual([...LINK_KINDS].sort());
    for (const label of Object.values(labels)) expect(label.trim()).not.toBe('');
  }
});

test('every skill has a name, a known category and a known level', () => {
  for (const skill of Object.values(SKILLS)) {
    expect(skill.name).not.toBe('');
    expect(Object.values(SKILL_CATEGORIES)).toContain(skill.category);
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

test('the real project files are valid and have their texts in every locale', () => {
  expect(() => readProjectSources()).not.toThrow();
});

test('no locale has texts for a project that does not exist', () => {
  const slugs = readProjectSources()
    .map((source) => source.slug)
    .sort();

  for (const code of LOCALE_CODES) {
    expect(Object.keys(LOCALES[code]!.content.projects).sort()).toEqual(slugs);
  }
});

test('a project with an unknown skill, category or kind of link is rejected by the type', () => {
  expectTypeOf<{ skills: ['nope'] }>().not.toExtend<Pick<ProjectDefinition, 'skills'>>();
  expectTypeOf<{ category: 'nope' }>().not.toExtend<Pick<ProjectDefinition, 'category'>>();
  expectTypeOf<{ links: [{ kind: 'nope'; href: string }] }>().not.toExtend<
    Pick<ProjectDefinition, 'links'>
  >();
});

test('the profile is written in every locale and well formed', () => {
  for (const code of LOCALE_CODES) {
    const texts = textsFor(code, code);

    expect(texts.list(profileKey('roles')).length).toBeGreaterThan(0);
    expect(texts.list(profileKey('bio')).length).toBeGreaterThan(0);

    for (const field of ['headline', 'availability'] as const) {
      expect(texts.find(profileKey(field))?.trim()).toBeTruthy();
    }
  }

  expect(PROFILE.careerStart).toMatch(/^\d{4}$/);
  expect(PROFILE.contact.email).toContain('@');
  for (const channel of PROFILE.contact.channels) {
    expect(LINK_KINDS).toContain(channel.kind);
    expect(channel.href).toMatch(/^(https:\/\/|mailto:)/);
  }
});
