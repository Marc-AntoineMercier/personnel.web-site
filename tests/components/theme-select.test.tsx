import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library';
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
  afterEach(cleanup);

  function openSelect() {
    fireEvent.keyDown(screen.getByRole('button', { name: /Theme/ }), {
      key: 'Enter',
    });
    flush();
  }

  test('is labelled and lists every theme', () => {
    setup();
    openSelect();

    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'Paper',
      'Ink',
      'Forest',
    ]);
  });

  test('names the themes in the language of the site', () => {
    window.localStorage.setItem('locale', 'fr');
    setup();
    fireEvent.keyDown(screen.getByRole('button', { name: /Thème/ }), {
      key: 'Enter',
    });
    flush();

    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'Papier',
      'Encre',
      'Forêt',
    ]);
  });

  test('shows the current theme', () => {
    window.localStorage.setItem('theme', 'dark');
    setup();

    expect(screen.getByRole('button', { name: /Theme/ })).toHaveTextContent(
      'Ink',
    );
  });

  test('choosing a theme applies it', () => {
    const { ctx } = setup();
    openSelect();

    fireEvent.pointerUp(screen.getByRole('option', { name: 'Forest' }), {
      pointerType: 'mouse',
    });
    flush();

    expect(ctx.theme).toBe('forest');
    expect(document.documentElement.dataset.theme).toBe('forest');
  });
});
