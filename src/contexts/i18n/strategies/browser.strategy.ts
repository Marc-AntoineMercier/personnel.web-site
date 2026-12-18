import { isClient } from '@solid-primitives/utils';
import { isLocale } from '../i18n.locales';
import type { Locale } from '../i18n.types';
import type { LocaleStrategy } from './locale-strategy';

function matchLanguageTag(tag: string): Locale | undefined {
  if (isLocale(tag)) return tag;
  const base = tag.split('-')[0];
  return isLocale(base) ? base : undefined;
}

export function browserStrategy(): LocaleStrategy {
  return {
    detect() {
      if (!isClient) return undefined;

      for (const tag of window.navigator.languages ?? []) {
        const match = matchLanguageTag(tag);
        if (match) return match;
      }
      return undefined;
    },
  };
}
