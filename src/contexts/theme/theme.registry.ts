import { THEMES } from './themes';
import type { ThemeInfo, ThemeName } from './theme.types';

export const THEME_LIST: readonly ThemeInfo[] = (
  Object.keys(THEMES) as ThemeName[]
).map((id) => ({
  id,
  name: THEMES[id].name,
  scheme: THEMES[id].scheme,
}));

export function isTheme(value: unknown): value is ThemeName {
  return typeof value === 'string' && Object.hasOwn(THEMES, value);
}
