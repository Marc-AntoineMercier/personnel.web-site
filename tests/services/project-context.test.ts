import { describe, expect, test } from 'vitest';

import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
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

    expect(Object.keys(french)).toEqual(Object.keys(PROJECT_CATEGORIES));

    for (const [id, label] of Object.entries(PROJECT_CATEGORIES)) {
      expect(french[id]).toBe(label.fr);
      expect(english[id]).toBe(label.en);
    }
  });

  test('falls back to the reference language for an unknown one', () => {
    expect(getSearchContext('de').categories).toEqual(
      getSearchContext('fr').categories,
    );
  });
});
