import { describe, expect, test } from 'vitest';

import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { LOCALES } from '@/contexts/i18n/i18n.locales';
import { getSearchContext } from '@/services/projects/project.context';

describe('getSearchContext', () => {
  test('lists every skill with its name and its level', () => {
    const { skills } = getSearchContext('fr');

    expect(Object.keys(skills)).toEqual(Object.keys(SKILLS));

    for (const [id, skill] of Object.entries(SKILLS)) {
      expect(skills[id]).toEqual({ name: skill.name, level: skill.level });
    }
  });

  test('lists every project category with its label in the language asked', () => {
    const french = getSearchContext('fr').categories;
    const english = getSearchContext('en').categories;

    const labels = (code: string) =>
      LOCALES[code]?.content.projectCategories as Record<string, string>;

    expect(Object.keys(french)).toEqual(Object.keys(PROJECT_CATEGORIES));

    for (const id of Object.keys(PROJECT_CATEGORIES)) {
      expect(french[id]).toBe(labels('fr')[id]);
      expect(english[id]).toBe(labels('en')[id]);
    }
  });

  test('falls back to the reference language for an unknown one', () => {
    expect(getSearchContext('de').categories).toEqual(
      getSearchContext('fr').categories,
    );
  });
});
