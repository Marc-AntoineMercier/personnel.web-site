export type ThemeScheme = 'light' | 'dark';

export type ThemeColors = {
  readonly background: string;
  readonly surface: string;
  readonly foreground: string;
  readonly muted: string;
  readonly border: string;
  readonly accent: string;
  readonly cursor: string;
  readonly success: string;
  readonly danger: string;
};

export type ThemeFonts = {
  readonly sans: string;
  readonly heading: string;
  readonly mono: string;
};

export type ThemeDefinition = {
  readonly name: string;
  readonly scheme: ThemeScheme;
  readonly colors: ThemeColors;
  readonly fonts: ThemeFonts;
};

export function defineTheme(theme: ThemeDefinition): ThemeDefinition {
  return theme;
}
