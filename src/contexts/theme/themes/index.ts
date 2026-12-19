import { darkTheme } from './dark.theme';
import { forestTheme } from './forest.theme';
import { lightTheme } from './light.theme';

export * from './theme-definition';
export * from './light.theme';
export * from './dark.theme';
export * from './forest.theme';

export const THEMES = {
  light: lightTheme,
  dark: darkTheme,
  forest: forestTheme,
} as const;
