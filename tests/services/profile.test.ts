import { describe, expect, test } from 'vitest';

import {
  computeStats,
  getStats,
  selectProfile,
  type ProfileDefinition,
} from '@/services';

const definition: ProfileDefinition = {
  name: 'N',
  roles: { fr: ['Dev'], en: ['Developer'] },
  headline: { fr: 'Titre', en: 'Headline' },
  bio: { fr: ['P1', 'P2'], en: ['Q1'] },
  availability: { open: true, label: { fr: 'Dispo', en: 'Open' } },
  careerStart: '2022',
  contact: {
    email: 'a@b.dev',
    channels: [{ label: { fr: 'Code', en: 'Source' }, href: 'https://x.dev' }],
  },
};

describe('selectProfile', () => {
  test('resolves every localized field', () => {
    expect(selectProfile(definition, 'en')).toEqual({
      name: 'N',
      roles: ['Developer'],
      headline: 'Headline',
      bio: ['Q1'],
      availability: { open: true, label: 'Open' },
      careerStart: '2022',
      contact: {
        email: 'a@b.dev',
        channels: [{ label: 'Source', href: 'https://x.dev' }],
      },
    });
  });

  test('falls back to French and keeps the quote optional', () => {
    const profile = selectProfile(
      { ...definition, quote: { fr: 'Citation', en: 'Quote' } },
      'es',
    );
    expect(profile.headline).toBe('Titre');
    expect(profile.quote).toBe('Citation');
    expect(selectProfile(definition, 'fr').quote).toBeUndefined();
  });

  test('leaves the quote absent when the definition has none', () => {
    expect('quote' in selectProfile(definition, 'fr')).toBe(false);
  });

  test('does not mutate its input', () => {
    const before = structuredClone(definition);
    selectProfile(definition, 'en');
    expect(definition).toEqual(before);
  });
});

describe('computeStats', () => {
  const now = new Date('2026-12-18T00:00:00Z');

  test('computes the years of practice', () => {
    expect(
      computeStats({ projectCount: 3, careerStart: '2022', learningCount: 2, now }),
    ).toEqual({ projects: 3, yearsOfPractice: 4, skillsLearning: 2 });
  });

  test.each(['2030', 'abc', '', '  ', '2022.5', 'NaN', '-5e999'])(
    'careerStart %j gives zero years',
    (careerStart) => {
      expect(
        computeStats({ projectCount: 0, careerStart, learningCount: 0, now })
          .yearsOfPractice,
      ).toBe(0);
    },
  );

  test('the career start year itself gives zero years', () => {
    expect(
      computeStats({ projectCount: 0, careerStart: '2026', learningCount: 0, now })
        .yearsOfPractice,
    ).toBe(0);
  });

  test('the facade returns whole non-negative numbers', () => {
    const stats = getStats(now);
    for (const value of Object.values(stats)) {
      expect(Number.isInteger(value) && value >= 0).toBe(true);
    }
  });
});
