import { cookieStorage } from '@solid-primitives/storage';
import { isClient } from '@solid-primitives/utils';
import type { LocaleStrategy } from './locale-strategy';

const ONE_YEAR = 60 * 60 * 24 * 365;

export function cookieStrategy(name: string): LocaleStrategy {
  return {
    detect() {
      if (!isClient) return undefined;

      return cookieStorage.getItem(name) ?? undefined;
    },

    save(locale) {
      if (!isClient) return;

      cookieStorage.setItem(name, locale, {
        path: '/',
        maxAge: ONE_YEAR,
        sameSite: 'Lax',
      });
    },
  };
}
