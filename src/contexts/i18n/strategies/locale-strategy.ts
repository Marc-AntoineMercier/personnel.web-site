import type { Locale } from '../i18n.types';

export interface LocaleStrategy {
  detect(): Locale | undefined;

  save?(locale: Locale): void;

  watch?(onChange: (locale: Locale) => void): () => void;
}
