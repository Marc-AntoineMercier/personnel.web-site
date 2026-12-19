import { describe, expect, test } from 'vitest';

import { projectFacets } from '@/services/projects/project.facets';
import { suggestTokens } from '@/services/projects/project.suggest';

import {
  CONTEXT,
  LABELS,
  NOW,
  PROJECTS,
} from '../helpers/search-fixtures';

const FACETS = projectFacets(PROJECTS, CONTEXT, LABELS, NOW);

function suggest(input: string, caret = input.length) {
  return suggestTokens(input, caret, FACETS);
}

function tokens(input: string, caret = input.length) {
  return suggest(input, caret).items.map((item) => item.token);
}

describe('suggestTokens for a qualifier', () => {
  test('suggests nothing for an empty input or an empty token', () => {
    expect(suggest('')).toEqual({ start: 0, end: 0, items: [] });
    expect(tokens('a  b', 2)).toEqual([]);
  });

  test('completes the name of a qualifier from its first letters', () => {
    expect(suggest('sk')).toEqual({
      start: 0,
      end: 2,
      items: [{ token: 'skill:', key: 'skill', label: 'skill:' }],
    });
    expect(tokens('c')).toEqual(['category:']);
    expect(tokens('is')).toEqual(['is:']);
  });

  test('offers every qualifier after a minus', () => {
    expect(tokens('-')).toEqual([
      '-category:',
      '-skill:',
      '-level:',
      '-is:',
      '-year:',
    ]);
  });

  test('keeps the minus when completing the name', () => {
    expect(tokens('-sk')).toEqual(['-skill:']);
  });

  test('suggests nothing for a word that starts no qualifier', () => {
    expect(tokens('solid')).toEqual([]);
  });
});

describe('suggestTokens for a value', () => {
  test('offers every skill, strongest level first, once the colon is typed', () => {
    expect(tokens('skill:')).toEqual(['skill:ts', 'skill:solid', 'skill:tailwind']);
  });

  test('labels a value with its display name', () => {
    expect(suggest('skill:so').items).toEqual([
      { token: 'skill:solid', key: 'skill', value: 'solid', label: 'Solid', count: 1 },
    ]);
  });

  test('also completes from the display name', () => {
    expect(tokens('skill:type')).toEqual(['skill:ts']);
    expect(tokens('skill:tailwind-c')).toEqual(['skill:tailwind']);
  });

  test('ignores accents and case', () => {
    expect(tokens('CATEGORY:WE')).toEqual(['category:web']);
  });

  test('completes the last value of a list and keeps the others', () => {
    expect(tokens('category:web,ap')).toEqual(['category:web,api']);
  });

  test('does not offer a value that is already in the list', () => {
    expect(tokens('category:web,')).toEqual(['category:web,api', 'category:web,mobile']);
  });

  test('goes on with the values that are left after a comma, for every qualifier', () => {
    expect(tokens('skill:ts,')).toEqual(['skill:ts,solid', 'skill:ts,tailwind']);
    expect(tokens('-skill:ts,')).toEqual(['-skill:ts,solid', '-skill:ts,tailwind']);
    expect(tokens('level:core,')).toEqual(['level:core,practiced', 'level:core,learning']);
    expect(tokens('is:featured,')).toEqual(['is:featured,ongoing']);
    expect(tokens('year:2026,')).toEqual(['year:2026,2025', 'year:2026,2024']);
  });

  test('suggests nothing once the token is complete', () => {
    expect(tokens('skill:solid')).toEqual([]);
  });

  test('keeps the minus in front of a value', () => {
    expect(tokens('-skill:so')).toEqual(['-skill:solid']);
  });

  test('offers the levels, the statuses and the years with their labels', () => {
    expect(suggest('level:').items.map((item) => item.label)).toEqual([
      'Maîtrisé',
      'Pratiqué',
      'En apprentissage',
    ]);
    expect(tokens('is:')).toEqual(['is:featured', 'is:ongoing']);
    expect(tokens('year:20')).toEqual(['year:2026', 'year:2025', 'year:2024']);
  });

  test('suggests nothing for a value that matches no option', () => {
    expect(tokens('skill:zzz')).toEqual([]);
  });
});

describe('suggestTokens at the caret', () => {
  test('works on the token under the caret, and gives its range', () => {
    const result = suggest('x skill:so y', 10);

    expect(result.start).toBe(2);
    expect(result.end).toBe(10);
    expect(result.items.map((item) => item.token)).toEqual(['skill:solid']);
  });

  test('suggests nothing when the caret is in the middle of a token', () => {
    expect(tokens('skill:so', 5)).toEqual([]);
  });

  test('offers at most eight suggestions', () => {
    const years = Array.from({ length: 12 }, (_, index) => `${2000 + index}`);
    const many = {
      ...FACETS,
      years: years.map((id) => ({ id, label: id, count: 1 })),
    };

    expect(suggestTokens('year:', 5, many).items).toHaveLength(8);
  });
});
