import { defineTheme } from './theme-definition';

export const darkTheme = defineTheme({
  name: 'Encre',
  scheme: 'dark',
  colors: {
    background: '#16120e',
    surface: '#211b15',
    foreground: '#f1e9da',
    muted: '#a89c88',
    border: '#3a3128',
    accent: '#e0764f',
    cursor: '#e0764f',
    success: '#7fb069',
    danger: '#e5737f',
  },
  fonts: {
    sans: '"Inter Variable", ui-sans-serif, system-ui, sans-serif',
    heading: '"Fraunces Variable", ui-serif, Georgia, serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
});
