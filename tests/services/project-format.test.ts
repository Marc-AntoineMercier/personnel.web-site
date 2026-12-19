import { describe, expect, test } from 'vitest';

import { SKILLS } from '@/content/skills';
import {
  formatProjectDate,
  formatProjectPeriod,
  getProjectCategoryLabel,
  getSkillName,
} from '@/services';

describe('formatProjectDate', () => {
  test('writes the month and the year in the language asked', () => {
    expect(formatProjectDate('2026-12', 'fr')).toBe('déc. 2026');
    expect(formatProjectDate('2026-12', 'en')).toBe('Dec 2026');
  });

  test('does not shift to the previous month in a western time zone', () => {
    expect(formatProjectDate('2026-01', 'en')).toBe('Jan 2026');
  });
});

describe('formatProjectPeriod', () => {
  test('shows the start and the end of a finished project', () => {
    expect(
      formatProjectPeriod({ from: '2026-01', to: '2026-03' }, 'en', 'ongoing'),
    ).toBe('Jan 2026 – Mar 2026');
  });

  test('says so when the project is still going', () => {
    expect(formatProjectPeriod({ from: '2026-12' }, 'fr', 'en cours')).toBe(
      'déc. 2026 – en cours',
    );
  });

  test('shows a single date when the project started and ended in one month', () => {
    expect(
      formatProjectPeriod({ from: '2026-05', to: '2026-05' }, 'en', 'ongoing'),
    ).toBe('May 2026');
  });
});

describe('getProjectCategoryLabel', () => {
  test('translates a known category', () => {
    expect(getProjectCategoryLabel('games', 'fr')).toBe('Jeux');
    expect(getProjectCategoryLabel('games', 'en')).toBe('Games');
  });

  test('falls back to the id for an unknown category', () => {
    expect(getProjectCategoryLabel('nope', 'fr')).toBe('nope');
  });
});

describe('getSkillName', () => {
  test('gives the display name of a known skill', () => {
    const [id, skill] = Object.entries(SKILLS)[0]!;

    expect(getSkillName(id)).toBe(skill.name);
  });

  test('falls back to the id for an unknown skill', () => {
    expect(getSkillName('nope')).toBe('nope');
  });
});
