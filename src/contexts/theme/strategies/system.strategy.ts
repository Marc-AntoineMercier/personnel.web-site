import { isClient } from '@solid-primitives/utils';
import type { ThemeName } from '../theme.types';
import type { ThemeStrategy } from './theme-strategy';

export type SystemThemes = {
  readonly light: ThemeName;
  readonly dark: ThemeName;
};

export const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

export function themeSystemStrategy(themes: SystemThemes): ThemeStrategy {
  return {
    detect() {
      if (!isClient || typeof window.matchMedia !== 'function') {
        return undefined;
      }

      return window.matchMedia(DARK_SCHEME_QUERY).matches
        ? themes.dark
        : themes.light;
    },
  };
}
