import type { ResolvedI18nConfig } from './i18n.types';
import { REFERENCE_LOCALE } from './i18n.locales';
import { browserStrategy, storageStrategy } from './strategies';

export const DEFAULT_I18N_CONFIG: ResolvedI18nConfig = {
  defaultLocale: REFERENCE_LOCALE,
  fallbackLocale: REFERENCE_LOCALE,
  strategies: [storageStrategy('locale'), browserStrategy()],
};
