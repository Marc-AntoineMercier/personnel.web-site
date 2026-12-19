import { defineTheme } from './theme-definition';

export const lightTheme = defineTheme({
  name: 'Papier',
  scheme: 'light',
  colors: {
    background: '#f5efe4',
    surface: '#ece4d3',
    foreground: '#1f1a14',
    muted: '#685e4f',
    border: '#d6cbb6',
    accent: '#b0401d',
    cursor: '#b0401d',
    success: '#3d6b3a',
    danger: '#9b2335',
  },
  fonts: {
    sans: '"Inter Variable", ui-sans-serif, system-ui, sans-serif',
    heading: '"Fraunces Variable", ui-serif, Georgia, serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
});
