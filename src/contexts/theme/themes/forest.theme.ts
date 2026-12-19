import { defineTheme } from './theme-definition';

export const forestTheme = defineTheme({
  name: 'Forest',
  scheme: 'dark',
  colors: {
    background: '#0f1f17',
    surface: '#173326',
    foreground: '#e8f3ec',
    muted: '#8fb09c',
    border: '#2c5a41',
    accent: '#4ade80',
    cursor: '#86efac',
    success: '#86efac',
    danger: '#fca5a5',
  },
  fonts: {
    sans: '"Inter Variable", ui-sans-serif, system-ui, sans-serif',
    heading: '"Fraunces Variable", ui-serif, Georgia, serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
});
