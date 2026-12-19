import { defineTheme } from './theme-definition';

export const darkTheme = defineTheme({
  name: 'Dark',
  scheme: 'dark',
  colors: {
    background: '#0b0b0f',
    surface: '#18181b',
    foreground: '#fafafa',
    muted: '#a1a1aa',
    border: '#3f3f46',
    accent: '#818cf8',
    cursor: '#a5b4fc',
  },
  fonts: {
    sans: '"Inter Variable", ui-sans-serif, system-ui, sans-serif',
    heading: '"Inter Variable", ui-sans-serif, system-ui, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
});
