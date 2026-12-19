import { fireEvent, render } from '@solidjs/testing-library';
import { flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import { ThemeSelect } from '@/components';
import { I18nProvider, ThemeProvider, useTheme, type ThemeContextValue } from '@/contexts';
import { mockMatchMedia, restoreMatchMedia } from '../helpers/match-media';

function setup() {
  let ctx!: ThemeContextValue;

  function Capture() {
    ctx = useTheme();
    return <ThemeSelect />;
  }

  const view = render(() => (
    <ThemeProvider>
      <I18nProvider>
        <Capture />
      </I18nProvider>
    </ThemeProvider>
  ));

  return { ctx, ...view };
}

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('locale', 'en');
  mockMatchMedia();
});

afterEach(() => {
  restoreMatchMedia();
  document.documentElement.removeAttribute('data-theme');
});

describe('ThemeSelect', () => {
  test('is labelled and lists every theme', () => {
    const { getByRole } = setup();
    const select = getByRole('combobox', { name: 'Theme' });

    expect([...select.querySelectorAll('option')].map((o) => o.textContent)).toEqual([
      'Light',
      'Dark',
      'Forest',
    ]);
  });

  test('selects the current theme', () => {
    window.localStorage.setItem('theme', 'dark');
    const { getByRole } = setup();

    expect((getByRole('combobox') as HTMLSelectElement).value).toBe('dark');
  });

  test('choosing a theme applies it', () => {
    const { ctx, getByRole } = setup();

    fireEvent.change(getByRole('combobox'), { target: { value: 'forest' } });
    flush();

    expect(ctx.theme).toBe('forest');
    expect(document.documentElement.dataset.theme).toBe('forest');
  });
});
