import type { THEMES, ThemeScheme } from './themes';
import type { ThemeOrigin } from './theme.reveal';
import type { ThemeStrategy } from './strategies/theme-strategy';

export type ThemeName = keyof typeof THEMES;

export type ThemeInfo = {
  readonly id: ThemeName;
  readonly name: string;
  readonly scheme: ThemeScheme;
};

export type ThemeConfig = {
  defaultTheme?: ThemeName;
  strategies?: readonly ThemeStrategy[];
};

export type ResolvedThemeConfig = Readonly<{
  defaultTheme: ThemeName;
  strategies: readonly ThemeStrategy[];
}>;

export type ThemeContextValue = {
  readonly theme: ThemeName;
  readonly themes: readonly ThemeInfo[];
  setTheme(theme: ThemeName, origin?: ThemeOrigin): void;
};
