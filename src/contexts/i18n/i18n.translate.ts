import { flatten, resolveTemplate } from '@solid-primitives/i18n';

import { LOCALES, REFERENCE_LOCALE } from './i18n.locales';
import type { TranslationArgs } from './i18n.types';

export type Texts = {
  find(key: string, args?: TranslationArgs): string | undefined;
  text(key: string, args?: TranslationArgs): string;
  list(key: string): readonly string[];
};

type FlatDictionary = Readonly<Record<string, unknown>>;

const FLATTENED = new Map<string, FlatDictionary>();

function flatOf(locale: string): FlatDictionary | undefined {
  const cached = FLATTENED.get(locale);
  if (cached) return cached;

  if (!Object.hasOwn(LOCALES, locale)) return undefined;

  const flat: FlatDictionary = flatten(
    LOCALES[locale] as unknown as Record<string, unknown>,
  );
  FLATTENED.set(locale, flat);

  return flat;
}

function own(flat: FlatDictionary | undefined, key: string): unknown {
  return flat !== undefined && Object.hasOwn(flat, key) ? flat[key] : undefined;
}

function isList(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function readExact(locale: string, key: string): unknown {
  return own(flatOf(locale), key);
}

export function textsFor(
  locale: string,
  fallbackLocale: string = REFERENCE_LOCALE,
): Texts {
  const read = (key: string) =>
    readExact(locale, key) ?? readExact(fallbackLocale, key);

  const find = (key: string, args?: TranslationArgs) => {
    const value = read(key);

    return typeof value === 'string' ? resolveTemplate(value, args) : undefined;
  };

  return {
    find,
    text: (key, args) => find(key, args) ?? key,
    list: (key) => {
      const value = read(key);

      return isList(value) ? value : [];
    },
  };
}
