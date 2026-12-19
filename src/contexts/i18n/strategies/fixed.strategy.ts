import type { Locale } from '../i18n.types';
import type { LocaleStrategy } from './locale-strategy';

export function fixedStrategy(locale: Locale): LocaleStrategy {
  return {
    detect: () => locale,
  };
}
