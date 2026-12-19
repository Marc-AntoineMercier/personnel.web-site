import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

import { THEMES } from '@/contexts';

const css = readFileSync(join(process.cwd(), 'src', 'styles', 'index.css'), 'utf8');

function kebab(value: string) {
  return value.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

const COLORS = Object.keys(THEMES.light.colors).filter((key) => key !== 'cursor');
const TEXT_TOKENS = ['display', 'title', 'heading', 'subheading', 'body', 'small', 'label'];

describe('index.css', () => {
  test.each(COLORS)('maps the %s theme color to a Tailwind color', (key) => {
    expect(css).toContain(`--color-${kebab(key)}: var(--theme-${kebab(key)});`);
  });

  test.each(TEXT_TOKENS)('defines the %s text size', (token) => {
    expect(css).toContain(`--text-${token}:`);
    expect(css).toContain(`--text-${token}--line-height:`);
  });

  test('keeps the corners between 3 and 4 px', () => {
    expect(css).toContain('--radius-sm: 3px;');
    expect(css).toContain('--radius-md: 4px;');
  });

  test('removes every default shadow', () => {
    expect(css).toContain('--shadow-*: initial;');
  });

  test('draws the grain behind the content and hides it for high contrast', () => {
    expect(css).toContain('--grain-opacity:');
    expect(css).toMatch(/body::before\s*\{[^}]*z-index:\s*-1/);
    expect(css).toMatch(
      /@media \(prefers-contrast: more\)\s*\{\s*body::before\s*\{\s*display:\s*none/,
    );
  });

  test('shows the focus ring in the accent color', () => {
    expect(css).toMatch(/:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--color-accent\)/);
  });

  test('loads Fraunces with its optical axis and its italic', () => {
    expect(css).toContain('@fontsource-variable/fraunces/opsz.css');
    expect(css).toContain('@fontsource-variable/fraunces/opsz-italic.css');
    expect(css).not.toContain('@fontsource-variable/fraunces/wght.css');
  });
});
