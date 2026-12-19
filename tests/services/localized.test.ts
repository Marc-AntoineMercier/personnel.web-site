import { expect, expectTypeOf, test } from 'vitest';

import { LOCALES, REFERENCE_LOCALE } from '@/contexts/i18n/i18n.locales';
import {
  CONTENT_LOCALES,
  isContentLocale,
  localize,
  missingLocales,
  type Localized,
} from '@/services';

const label: Localized<string> = { fr: 'bonjour', en: 'hello' };

test('content locales match the dictionaries in src/locales', () => {
  expect([...CONTENT_LOCALES].sort()).toEqual(Object.keys(LOCALES).sort());
});

test('content locales include the reference locale', () => {
  expect(CONTENT_LOCALES).toContain(REFERENCE_LOCALE);
});

test('a single-locale value is rejected by the type', () => {
  expectTypeOf<{ fr: string }>().not.toExtend<Localized<string>>();
});

test.each([
  ['fr', true],
  ['en', true],
  ['es', false],
  [3, false],
  [undefined, false],
  ['constructor', false],
  ['toString', false],
  ['__proto__', false],
])('isContentLocale(%j) is %s', (value, expected) =>
  expect(isContentLocale(value)).toBe(expected),
);

test('localize returns the wanted locale', () => {
  expect(localize(label, 'en')).toBe('hello');
});

test('localize falls back to the reference locale for an unknown locale', () => {
  expect(localize(label, 'es')).toBe('bonjour');
});

test.each(['constructor', 'toString', '__proto__'])(
  'localize does not read the inherited member %s',
  (locale) => {
    expect(localize(label, locale)).toBe('bonjour');
  },
);

test('localize uses an explicit fallback', () => {
  expect(localize(label, 'es', 'en')).toBe('hello');
});

test('localize falls back when the wanted locale is absent at runtime', () => {
  expect(
    localize({ fr: 'bonjour' } as unknown as Localized<string>, 'en'),
  ).toBe('bonjour');
});

test.each([
  [label, []],
  [{ fr: 'a' }, ['en']],
  [{ fr: 'a', en: '' }, ['en']],
  [undefined, ['fr', 'en']],
  [null, ['fr', 'en']],
  [{ fr: 'a', en: null }, ['en']],
  ['text', ['fr', 'en']],
])('missingLocales(%j) is %j', (value, expected) => {
  expect(missingLocales(value)).toEqual(expected);
});
