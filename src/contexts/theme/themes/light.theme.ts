import { defineTheme } from './theme-definition';

export const lightTheme = defineTheme({
  name: 'Light',
  scheme: 'light',
  colors: {
    background: '#ffffff',
    surface: '#f4f4f5',
    foreground: '#18181b',
    muted: '#71717a',
    border: '#d4d4d8',
    accent: '#6366f1',
    cursor: '#6366f1',
  },
  fonts: {
    sans: '"Inter Variable", ui-sans-serif, system-ui, sans-serif',
    heading: '"Inter Variable", ui-sans-serif, system-ui, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
});
