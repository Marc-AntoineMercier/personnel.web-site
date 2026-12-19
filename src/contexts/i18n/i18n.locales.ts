import type { LocaleInfo, RawDictionary } from './i18n.types';

const modules = import.meta.glob<RawDictionary>('/src/locales/*.json', {
  eager: true,
  import: 'default',
});

export const LOCALES: Readonly<Record<string, RawDictionary>> =
  Object.fromEntries(
    Object.entries(modules).map(([path, mod]) => [
      path.slice(path.lastIndexOf('/') + 1, -'.json'.length),
      mod,
    ]),
  );

export const REFERENCE_LOCALE = 'fr';

export const LOCALE_LIST: readonly LocaleInfo[] = Object.entries(LOCALES)
  .map(([code, dict]) => ({ code, name: dict.meta.name }))
  .sort((a, b) => a.code.localeCompare(b.code));

export function isLocale(code: unknown): boolean {
  return typeof code === 'string' && Object.hasOwn(LOCALES, code);
}
