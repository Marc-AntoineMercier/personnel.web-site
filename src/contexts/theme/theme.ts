import { createEffect, createSignal, flush, onCleanup } from 'solid-js';
import { DEFAULT_THEME_CONFIG } from './theme.config';
import { isTheme, THEME_LIST } from './theme.registry';
import { revealTransition } from './theme.reveal';
import type {
  ResolvedThemeConfig,
  ThemeConfig,
  ThemeContextValue,
  ThemeName,
} from './theme.types';

export function detectTheme(config: ResolvedThemeConfig): ThemeName {
  for (const strategy of config.strategies) {
    const found = strategy.detect();
    if (found !== undefined && isTheme(found)) return found;
  }

  return config.defaultTheme;
}

export function createTheme(props: ThemeConfig): ThemeContextValue {
  const config: ResolvedThemeConfig = {
    get defaultTheme() {
      return props.defaultTheme ?? DEFAULT_THEME_CONFIG.defaultTheme;
    },
    get strategies() {
      return props.strategies ?? DEFAULT_THEME_CONFIG.strategies;
    },
  };

  const [theme, setActiveTheme] = createSignal<ThemeName>(detectTheme(config));

  for (const strategy of config.strategies) {
    const stop = strategy.watch?.((next) => {
      if (isTheme(next)) setActiveTheme(next);
    });
    if (stop) onCleanup(stop);
  }

  createEffect(
    () => theme(),
    (name) => {
      document.documentElement.dataset.theme = name;
    },
  );

  return {
    get theme() {
      return theme();
    },
    themes: THEME_LIST,
    setTheme(next, origin) {
      if (!isTheme(next)) return;
      for (const strategy of config.strategies) strategy.save?.(next);
      revealTransition(() => {
        setActiveTheme(next);
        flush();
      }, origin);
    },
  };
}
