import { afterEach, describe, expect, test } from 'vitest';

import {
  THEMES,
  defineTheme,
  themeBootScript,
  themeCss,
  type ThemeBootOptions,
} from '@/contexts';

function runBoot(options?: ThemeBootOptions) {
  new Function(themeBootScript(options))();

  return document.documentElement.getAttribute('data-theme');
}

afterEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('themeCss', () => {
  test('emits one block per theme with its variables and color scheme', () => {
    const css = themeCss();

    for (const [id, theme] of Object.entries(THEMES)) {
      expect(css).toContain(`html[data-theme="${id}"]{color-scheme:${theme.scheme};`);
    }

    expect(css).toContain('--theme-background:#ffffff');
    expect(css).toContain('--theme-cursor:#a5b4fc');
  });

  test('turns camelCase color names into kebab-case variables', () => {
    const custom = defineTheme({
      name: 'Custom',
      scheme: 'light',
      colors: { ...THEMES.light.colors, foreground: '#111111' },
      fonts: { sans: 'A', heading: 'B', mono: 'C' },
    });

    expect(themeCss({ custom })).toBe(
      `html[data-theme="custom"]{color-scheme:light;--theme-background:#ffffff;--theme-surface:#f4f4f5;--theme-foreground:#111111;--theme-muted:#71717a;--theme-border:#d4d4d8;--theme-accent:#6366f1;--theme-cursor:#6366f1;--theme-font-sans:A;--theme-font-heading:B;--theme-font-mono:C}
html[data-theme="custom"] .shiki,html[data-theme="custom"] .shiki span{color:var(--shiki-light)}`,
    );
  });

  test('colors the code of each theme with the matching shiki variant', () => {
    const css = themeCss();

    expect(css).toContain('html[data-theme="light"] .shiki span{color:var(--shiki-light)}');
    expect(css).toContain('html[data-theme="forest"] .shiki span{color:var(--shiki-dark)}');
  });

  test('emits the fonts of each theme', () => {
    const css = themeCss();

    expect(css).toContain('--theme-font-sans:"Inter Variable"');
    expect(css).toContain('--theme-font-heading:"Fraunces Variable"');
    expect(css).toContain('--theme-font-mono:ui-monospace');
  });

  test('every theme defines the same variables', () => {
    const names = (theme: (typeof THEMES)[keyof typeof THEMES]) =>
      Object.keys(theme.colors).sort();

    for (const theme of Object.values(THEMES)) {
      expect(names(theme)).toEqual(names(THEMES.light));
    }
  });
});

describe('themeBootScript', () => {
  test('does not contain characters that HTML would escape', () => {
    expect(themeBootScript()).not.toMatch(/[<>&]/);
  });

  test('applies the saved theme', () => {
    window.localStorage.setItem('theme', 'forest');

    expect(runBoot()).toBe('forest');
  });

  test('falls back to the system scheme when nothing valid is saved', () => {
    window.localStorage.setItem('theme', 'neon');
    window.matchMedia = ((query: string) => ({
      matches: query.includes('dark'),
    })) as typeof window.matchMedia;

    expect(runBoot()).toBe('dark');

    Reflect.deleteProperty(window, 'matchMedia');
  });

  test('falls back to the default theme without matchMedia', () => {
    expect(runBoot()).toBe('light');
  });

  test('takes its settings from the options', () => {
    window.localStorage.setItem('mode', 'dark');

    expect(runBoot({ storageKey: 'mode', themes: ['dark'] })).toBe('dark');
    expect(runBoot({ storageKey: 'missing', themes: ['dark'], fallback: 'dark' })).toBe('dark');
  });
});
