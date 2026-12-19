import type { ResolvedThemeConfig, ThemeName } from './theme.types';
import { themeStorageStrategy, themeSystemStrategy } from './strategies';

export const THEME_STORAGE_KEY = 'theme';

export const DEFAULT_THEME: ThemeName = 'light';

export const SYSTEM_THEMES = { light: 'light', dark: 'dark' } as const;

export const DEFAULT_THEME_CONFIG: ResolvedThemeConfig = {
  defaultTheme: DEFAULT_THEME,
  strategies: [
    themeStorageStrategy(THEME_STORAGE_KEY),
    themeSystemStrategy(SYSTEM_THEMES),
  ],
};
