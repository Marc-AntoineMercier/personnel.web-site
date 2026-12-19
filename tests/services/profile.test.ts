import { afterEach, describe, expect, test, vi } from 'vitest';

import { PROFILE } from '@/content/profile';
import { SKILLS } from '@/content/skills';
import {
  computeStats,
  getStats,
  selectProfile,
  type ProfileDefinition,
} from '@/services';
import { getVisibleProjectSources } from '@/services/projects/project';

import {
  DRAFT_PROJECT,
  PUBLISHED_PROJECT,
  mockProjectContent,
  unmockProjectContent,
} from '../helpers/project-fixtures';
import { fakeTexts } from '../helpers/texts';

const definition: ProfileDefinition = {
  name: 'N',
  availability: { open: true },
  careerStart: '2022',
  contact: {
    email: 'a@b.dev',
    channels: [{ kind: 'source', href: 'https://x.dev' }],
  },
};
const texts = fakeTexts({
  'content.profile.roles': ['Developer'],
  'content.profile.headline': 'Headline',
  'content.profile.bio': ['Q1', 'Q2'],
  'content.profile.availability': 'Open',
  'content.links.source': 'Source',
});

describe('selectProfile', () => {
  test('reads every text of the profile', () => {
    expect(selectProfile(definition, texts)).toEqual({
      name: 'N',
      roles: ['Developer'],
      headline: 'Headline',
      bio: ['Q1', 'Q2'],
      availability: { open: true, label: 'Open' },
      careerStart: '2022',
      contact: {
        email: 'a@b.dev',
        channels: [{ label: 'Source', href: 'https://x.dev' }],
      },
    });
  });

  test('adds the quote when the dictionary has one', () => {
    const withQuote = fakeTexts({ 'content.profile.quote': 'Quote' });

    expect(selectProfile(definition, withQuote).quote).toBe('Quote');
  });

  test('leaves the quote absent when the dictionary has none', () => {
    expect('quote' in selectProfile(definition, texts)).toBe(false);
  });

  test('gives an empty list when the roles or the biography are not written', () => {
    const profile = selectProfile(definition, fakeTexts());

    expect([profile.roles, profile.bio]).toEqual([[], []]);
  });

  test('does not mutate its input', () => {
    const before = structuredClone(definition);
    selectProfile(definition, texts);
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

  test.each([
    '2030',
    'abc',
    '',
    '  ',
    '2022.5',
    'NaN',
    '-5e999',
    '-3',
    '1e3',
    '0x7E6',
  ])(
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

  test('a career start with surrounding spaces is trimmed', () => {
    expect(
      computeStats({ projectCount: 0, careerStart: ' 2022 ', learningCount: 0, now })
        .yearsOfPractice,
    ).toBe(4);
  });

  test('an invalid date gives zero years', () => {
    expect(
      computeStats({
        projectCount: 0,
        careerStart: '2022',
        learningCount: 0,
        now: new Date('not a date'),
      }).yearsOfPractice,
    ).toBe(0);
  });

  test.each([
    ['2026-12-31T23:30:00-05:00', 1],
    ['2026-12-31T23:30:00Z', 0],
  ])('the year of %s is read in UTC', (instant, years) => {
    expect(
      computeStats({
        projectCount: 0,
        careerStart: '2026',
        learningCount: 0,
        now: new Date(instant),
      }).yearsOfPractice,
    ).toBe(years);
  });
});

describe('getStats', () => {
  const now = new Date('2100-01-01T00:00:00Z');

  afterEach(() => {
    vi.unstubAllEnvs();
    unmockProjectContent();
    vi.doUnmock('@/content/skills');
    vi.doUnmock('@/content/profile');
    vi.resetModules();
  });

  test('returns whole non-negative numbers', () => {
    const stats = getStats(now);
    for (const value of Object.values(stats)) {
      expect(Number.isInteger(value) && value >= 0).toBe(true);
    }
  });

  test('derives every figure from the content', () => {
    expect(getStats(now)).toEqual({
      projects: getVisibleProjectSources().length,
      yearsOfPractice: computeStats({
        projectCount: 0,
        careerStart: PROFILE.careerStart,
        learningCount: 0,
        now,
      }).yearsOfPractice,
      skillsLearning: Object.values(SKILLS).filter((skill) => skill.level === 'learning')
        .length,
    });
  });

  test('counts the published projects, the skills being learned and the years since the career start', async () => {
    vi.stubEnv('DEV', false);
    mockProjectContent([PUBLISHED_PROJECT, DRAFT_PROJECT]);
    vi.doMock('@/content/skills', () => ({
      SKILLS: {
        a: { level: 'learning' },
        b: { level: 'learning' },
        c: { level: 'core' },
      },
    }));
    vi.doMock('@/content/profile', () => ({ PROFILE: { careerStart: '2020' } }));
    vi.resetModules();
    const { getStats: facade } = await import('@/services/profile/profile');

    expect(facade(new Date('2026-06-01T00:00:00Z'))).toEqual({
      projects: 1,
      yearsOfPractice: 6,
      skillsLearning: 2,
    });
  });
});
