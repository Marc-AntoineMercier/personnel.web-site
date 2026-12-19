import type { ThemeName } from '../theme.types';
import type { ThemeStrategy } from './theme-strategy';

export function themeFixedStrategy(theme: ThemeName): ThemeStrategy {
  return {
    detect: () => theme,
  };
}
