import type { Flatten } from '@solid-primitives/i18n';
import type reference from '@/locales/fr.json';
import type { LocaleStrategy } from './strategies/locale-strategy';

export type Locale = string;

export type RawDictionary = typeof reference;

export type Dictionary = Flatten<RawDictionary>;

export type TranslationKey = keyof Dictionary & string;

export type TranslationArgs = Record<string, unknown>;

export type LocaleInfo = {
  readonly code: Locale;
  readonly name: string;
};

export type I18nConfig = {
  defaultLocale?: Locale;
  fallbackLocale?: Locale;
  strategies?: readonly LocaleStrategy[];
};

export type ResolvedI18nConfig = Readonly<Required<I18nConfig>>;

export type I18nContextValue = {
  readonly locale: Locale;
  readonly locales: readonly LocaleInfo[];
  setLocale(locale: Locale): void;
  t(key: TranslationKey, args?: TranslationArgs): string;
};
