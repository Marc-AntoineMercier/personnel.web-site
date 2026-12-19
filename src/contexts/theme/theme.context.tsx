import { createContext, useContext, type ParentProps } from 'solid-js';
import { createTheme } from './theme';
import type { ThemeConfig, ThemeContextValue } from './theme.types';

export const ThemeContext = createContext<ThemeContextValue>();

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) throw new Error('useTheme must be used within a ThemeProvider');

  return context;
}

export function ThemeProvider(props: ParentProps<ThemeConfig>) {
  return <ThemeContext value={createTheme(props)}>{props.children}</ThemeContext>;
}
