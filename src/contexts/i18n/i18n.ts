import { flatten, resolveTemplate } from '@solid-primitives/i18n';
import { createEffect, createMemo, createSignal, onCleanup } from 'solid-js';
import { DEFAULT_I18N_CONFIG } from './i18n.config';
import { isLocale, LOCALE_LIST, LOCALES } from './i18n.locales';
import type {
  Dictionary,
  I18nConfig,
  I18nContextValue,
  Locale,
  ResolvedI18nConfig,
} from './i18n.types';

export function detectLocale(config: ResolvedI18nConfig): Locale {
  for (const strategy of config.strategies) {
    const found = strategy.detect();
    if (found !== undefined && isLocale(found)) return found;
  }

  if (isLocale(config.defaultLocale)) return config.defaultLocale;
  return LOCALE_LIST[0]?.code ?? config.defaultLocale;
}

export function createI18n(props: I18nConfig): I18nContextValue {
  const config: ResolvedI18nConfig = {
    get defaultLocale() {
      return props.defaultLocale ?? DEFAULT_I18N_CONFIG.defaultLocale;
    },
    get fallbackLocale() {
      return props.fallbackLocale ?? DEFAULT_I18N_CONFIG.fallbackLocale;
    },
    get strategies() {
      return props.strategies ?? DEFAULT_I18N_CONFIG.strategies;
    },
  };

  const [locale, setActiveLocale] = createSignal<Locale>(detectLocale(config));

  for (const strategy of config.strategies) {
    const stop = strategy.watch?.((next) => {
      if (isLocale(next)) setActiveLocale(next);
    });
    if (stop) onCleanup(stop);
  }

  const dictionary = createMemo<Dictionary>(() =>
    flatten(LOCALES[locale()]),
  );

  const fallbackDictionary = createMemo<Dictionary>(() =>
    flatten(LOCALES[config.fallbackLocale] ?? LOCALES[locale()]),
  );

  createEffect(
    () => locale(),
    (code) => {
      document.documentElement.lang = code;
    },
  );

  return {
    get locale() {
      return locale();
    },
    locales: LOCALE_LIST,
    setLocale(next) {
      if (!isLocale(next)) return;
      setActiveLocale(next);
      for (const strategy of config.strategies) strategy.save?.(next);
    },
    t(key, args) {
      const value = dictionary()[key] ?? fallbackDictionary()[key];
      return typeof value === 'string' ? resolveTemplate(value, args) : key;
    },
  };
}
