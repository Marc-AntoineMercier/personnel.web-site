import { describe, expect, test } from 'vitest';

import {
  hasFilter,
  parseQuery,
  removeToken,
  tokenize,
  toggleFilter,
} from '@/services/search';

const KEYS = ['skill', 'category', 'year'];

describe('tokenize', () => {
  test('splits on whitespace and gives the position of each token', () => {
    expect(tokenize('a  bb')).toEqual([
      { text: 'a', start: 0, end: 1 },
      { text: 'bb', start: 3, end: 5 },
    ]);
  });

  test('keeps a quoted expression together', () => {
    expect(tokenize('"a b" c').map((token) => token.text)).toEqual(['"a b"', 'c']);
  });

  test('keeps a quoted value together with its qualifier', () => {
    expect(
      tokenize('skill:"tailwind css" x').map((token) => token.text),
    ).toEqual(['skill:"tailwind css"', 'x']);
  });

  test('lets an unclosed quote run to the end', () => {
    expect(tokenize('a "b c').map((token) => token.text)).toEqual(['a', '"b c']);
  });

  test('gives nothing for an empty or blank input', () => {
    expect(tokenize('')).toEqual([]);
    expect(tokenize('   ')).toEqual([]);
  });
});

describe('parseQuery', () => {
  test('separates the free words from the qualifiers', () => {
    expect(parseQuery('solid skill:vite site', KEYS)).toEqual({
      terms: ['solid', 'site'],
      filters: [{ key: 'skill', values: ['vite'], negated: false }],
    });
  });

  test('reads a leading minus as a negation', () => {
    expect(parseQuery('-category:api', KEYS).filters).toEqual([
      { key: 'category', values: ['api'], negated: true },
    ]);
  });

  test('treats an unknown qualifier as a free word', () => {
    expect(parseQuery('truc:x', KEYS)).toEqual({ terms: ['truc:x'], filters: [] });
  });

  test('ignores the case of the qualifier but keeps the case of the value', () => {
    expect(parseQuery('SKILL:Solid', KEYS).filters).toEqual([
      { key: 'skill', values: ['Solid'], negated: false },
    ]);
  });

  test('reads a comma as a list of values', () => {
    expect(parseQuery('category:web,api,', KEYS).filters[0]?.values).toEqual([
      'web',
      'api',
    ]);
  });

  test('reads a quoted value without its quotes', () => {
    expect(parseQuery('skill:"tailwind css"', KEYS).filters[0]?.values).toEqual([
      'tailwind css',
    ]);
  });

  test('reads a quoted expression as one free word without its quotes', () => {
    expect(parseQuery('"hello world"', KEYS).terms).toEqual(['hello world']);
  });

  test('ignores a qualifier that has no value yet', () => {
    expect(parseQuery('skill: -category:', KEYS)).toEqual({
      terms: [],
      filters: [],
    });
  });

  test('keeps a minus that is not followed by a known qualifier', () => {
    expect(parseQuery('-foo', KEYS).terms).toEqual(['-foo']);
  });

  test('gives nothing for an empty query', () => {
    expect(parseQuery('', KEYS)).toEqual({ terms: [], filters: [] });
  });
});

describe('hasFilter', () => {
  test('finds a value of a positive qualifier, whatever the case', () => {
    expect(hasFilter('category:web,api', 'category', 'API')).toBe(true);
  });

  test('ignores negated qualifiers and other keys', () => {
    expect(hasFilter('-skill:solid', 'skill', 'solid')).toBe(false);
    expect(hasFilter('category:solid', 'skill', 'solid')).toBe(false);
  });
});

describe('toggleFilter in add mode', () => {
  test('adds the qualifier, then removes it', () => {
    const added = toggleFilter('solid', 'skill', 'vite', 'add');

    expect(added).toBe('solid skill:vite');
    expect(toggleFilter(added, 'skill', 'vite', 'add')).toBe('solid');
  });

  test('stacks several values as separate qualifiers', () => {
    const query = toggleFilter('skill:a', 'skill', 'b', 'add');

    expect(query).toBe('skill:a skill:b');
    expect(toggleFilter(query, 'skill', 'b', 'add')).toBe('skill:a');
  });

  test('quotes a value that has a space', () => {
    expect(toggleFilter('', 'skill', 'tailwind css', 'add')).toBe(
      'skill:"tailwind css"',
    );
  });
});

describe('toggleFilter in merge mode', () => {
  test('joins the values of one qualifier with commas', () => {
    expect(toggleFilter('category:web', 'category', 'api', 'merge')).toBe(
      'category:web,api',
    );
  });

  test('takes a value out of the list, and drops the qualifier with its last value', () => {
    expect(toggleFilter('category:web,api', 'category', 'web', 'merge')).toBe(
      'category:api',
    );
    expect(toggleFilter('x category:api', 'category', 'api', 'merge')).toBe('x');
  });

  test('adds a new qualifier when there is none', () => {
    expect(toggleFilter('x', 'category', 'web', 'merge')).toBe('x category:web');
  });
});

describe('toggleFilter in replace mode', () => {
  test('replaces the value of the qualifier', () => {
    expect(toggleFilter('x year:2025', 'year', '2026', 'replace')).toBe(
      'x year:2026',
    );
  });

  test('removes the qualifier when it already holds exactly that value', () => {
    expect(toggleFilter('year:2026', 'year', '2026', 'replace')).toBe('');
  });
});

describe('toggleFilter in general', () => {
  test('keeps the other words and qualifiers as they were, with single spaces', () => {
    expect(
      toggleFilter('  a   -skill:b  ', 'category', 'web', 'merge'),
    ).toBe('a -skill:b category:web');
  });
});

describe('removeToken', () => {
  test('takes one token out and tidies the spaces', () => {
    const tokens = tokenize('a skill:b c');

    expect(removeToken('a skill:b c', tokens[1]!)).toBe('a c');
  });
});
