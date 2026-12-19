import { describe, expect, test } from 'vitest';

import { readExact, textsFor } from '@/contexts/i18n/i18n.translate';

describe('textsFor', () => {
  test('reads a text in the language asked', () => {
    expect(textsFor('fr').text('home.title')).toBe('Bonjour');
    expect(textsFor('en').text('home.title')).toBe('Hello');
  });

  test('fills the variables of a text', () => {
    expect(textsFor('en').text('home.greeting', { name: 'Marc' })).toBe(
      'Welcome, Marc!',
    );
  });

  test('falls back to the reference language for an unknown language', () => {
    expect(textsFor('es').text('home.title')).toBe('Bonjour');
  });

  test('uses the fallback language that is given', () => {
    expect(textsFor('es', 'en').text('home.title')).toBe('Hello');
  });

  test('gives the key back when no language has the text', () => {
    expect(textsFor('en').text('no.such.key')).toBe('no.such.key');
    expect(textsFor('en').find('no.such.key')).toBeUndefined();
  });

  test('does not take a section of the dictionary for a text', () => {
    expect(textsFor('en').find('home')).toBeUndefined();
    expect(textsFor('en').text('home')).toBe('home');
  });

  test('does not read the members every object inherits', () => {
    expect(textsFor('en').find('constructor')).toBeUndefined();
    expect(readExact('en', 'toString')).toBeUndefined();
  });

  test('reads a list of texts, and an empty list for anything else', () => {
    const bio = textsFor('en').list('content.profile.bio');

    expect(bio.length).toBeGreaterThan(0);
    expect(bio.every((paragraph) => typeof paragraph === 'string')).toBe(true);
    expect(textsFor('en').list('home.title')).toEqual([]);
    expect(textsFor('en').list('no.such.key')).toEqual([]);
  });
});

describe('readExact', () => {
  test('reads a value in that language only, without any fallback', () => {
    expect(readExact('en', 'home.title')).toBe('Hello');
    expect(readExact('es', 'home.title')).toBeUndefined();
  });

  test('reads every item of a list as its own key', () => {
    const [first] = textsFor('fr').list('content.profile.bio');

    expect(readExact('fr', 'content.profile.bio.0')).toBe(first);
  });
});
