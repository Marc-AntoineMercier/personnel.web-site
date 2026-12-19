import { REFERENCE_LOCALE } from '@/contexts/i18n/i18n.locales';

import {
  CONTENT_LOCALES,
  type ContentLocale,
  type Localized,
} from './localized.types';

export function isContentLocale(value: unknown): value is ContentLocale {
  return CONTENT_LOCALES.some((locale) => locale === value);
}

export function localize<T>(
  value: Localized<T>,
  locale: string,
  fallbackLocale: ContentLocale = REFERENCE_LOCALE,
): T {
  const wanted = isContentLocale(locale) ? value[locale] : undefined;

  return wanted ?? value[fallbackLocale];
}

export function missingLocales(value: unknown): readonly ContentLocale[] {
  if (typeof value !== 'object' || value === null) return [...CONTENT_LOCALES];

  const record = value as Readonly<Record<string, unknown>>;

  return CONTENT_LOCALES.filter(
    (locale) =>
      record[locale] === undefined ||
      record[locale] === null ||
      record[locale] === '',
  );
}
