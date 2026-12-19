import { fireEvent, render } from '@solidjs/testing-library';
import { flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import {
  THEME_LIST,
  THEMES,
  ThemeProvider,
  themeFixedStrategy,
  themeStorageStrategy,
  themeSystemStrategy,
  useTheme,
  type ThemeConfig,
  type ThemeContextValue,
  type ThemeStrategy,
} from '@/contexts';
import { mockMatchMedia, restoreMatchMedia } from '../helpers/match-media';

function setup(config: ThemeConfig = {}) {
  let ctx!: ThemeContextValue;

  function Capture() {
    ctx = useTheme();
    return null;
  }

  const view = render(() => (
    <ThemeProvider {...config}>
      <Capture />
    </ThemeProvider>
  ));

  return { ctx, ...view };
}

function storageEvent(key: string, newValue: string | null) {
  window.dispatchEvent(
    new StorageEvent('storage', {
      key,
      newValue,
      storageArea: window.localStorage,
    }),
  );
}

beforeEach(() => {
  window.localStorage.clear();
  mockMatchMedia();
});

afterEach(() => {
  restoreMatchMedia();
  document.documentElement.removeAttribute('data-theme');
  Reflect.deleteProperty(document, 'startViewTransition');
  document.documentElement.removeAttribute('style');
});

describe('ThemeProvider', () => {
  test('lists every registered theme', () => {
    const { ctx } = setup();

    expect(ctx.themes.map((item) => item.id)).toEqual(Object.keys(THEMES));
    expect(THEME_LIST).toBe(ctx.themes);
    expect(ctx.themes[1]).toEqual({ id: 'dark', name: 'Encre', scheme: 'dark' });
  });

  test('starts on the light theme by default', () => {
    const { ctx } = setup();
    flush();

    expect(ctx.theme).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  test('follows the dark preference of the system', () => {
    mockMatchMedia({ dark: true });
    const { ctx } = setup();

    expect(ctx.theme).toBe('dark');
  });

  test('a saved theme wins over the system preference', () => {
    mockMatchMedia({ dark: true });
    window.localStorage.setItem('theme', 'forest');
    const { ctx } = setup();

    expect(ctx.theme).toBe('forest');
  });

  test('ignores a saved theme that does not exist', () => {
    window.localStorage.setItem('theme', 'neon');
    const { ctx } = setup();

    expect(ctx.theme).toBe('light');
  });

  test('uses the default theme when no strategy answers', () => {
    const { ctx } = setup({ defaultTheme: 'forest', strategies: [] });

    expect(ctx.theme).toBe('forest');
  });

  test('setTheme switches the theme, saves it and updates the document', () => {
    const { ctx } = setup();

    ctx.setTheme('forest');
    flush();

    expect(ctx.theme).toBe('forest');
    expect(window.localStorage.getItem('theme')).toBe('forest');
    expect(document.documentElement.dataset.theme).toBe('forest');
  });

  test('reveals the new theme from the given origin with a view transition', () => {
    const startViewTransition = vi.fn((update: () => void) => {
      update();
    });
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: startViewTransition,
    });
    const { ctx } = setup();

    ctx.setTheme('forest', { x: 40, y: 12 });

    expect(startViewTransition).toHaveBeenCalledOnce();
    expect(document.documentElement.style.getPropertyValue('--vt-x')).toBe(
      '40px',
    );
    expect(document.documentElement.style.getPropertyValue('--vt-y')).toBe(
      '12px',
    );
    expect(document.documentElement.dataset.theme).toBe('forest');
    expect(window.localStorage.getItem('theme')).toBe('forest');
  });

  test('skips the view transition when motion is reduced', () => {
    const startViewTransition = vi.fn();
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: startViewTransition,
    });
    mockMatchMedia({ reduced: true });
    const { ctx } = setup();

    ctx.setTheme('forest', { x: 1, y: 1 });
    flush();

    expect(startViewTransition).not.toHaveBeenCalled();
    expect(document.documentElement.dataset.theme).toBe('forest');
  });

  test('setTheme ignores an unknown theme', () => {
    const { ctx } = setup();

    ctx.setTheme('neon' as never);
    flush();

    expect(ctx.theme).toBe('light');
    expect(window.localStorage.getItem('theme')).toBeNull();
  });

  test('follows the theme saved by another tab', () => {
    const { ctx } = setup();

    storageEvent('theme', 'dark');
    flush();
    expect(ctx.theme).toBe('dark');

    storageEvent('theme', 'neon');
    storageEvent('other', 'forest');
    storageEvent('theme', null);
    flush();
    expect(ctx.theme).toBe('dark');
  });

  test('stops listening to storage once unmounted', () => {
    const { ctx, unmount } = setup();

    unmount();
    storageEvent('theme', 'forest');
    flush();

    expect(ctx.theme).toBe('light');
  });

  test('throws when used outside a provider', () => {
    function Orphan() {
      useTheme();
      return null;
    }

    expect(() => render(() => <Orphan />)).toThrow(/no provider/i);
  });
});

describe('theme strategies', () => {
  test('strategies are tried in order', () => {
    const { ctx } = setup({
      strategies: [
        { detect: () => 'neon' },
        themeFixedStrategy('forest'),
        themeFixedStrategy('dark'),
      ],
    });

    expect(ctx.theme).toBe('forest');
  });

  test('setTheme saves through every strategy that can save', () => {
    const saved: string[] = [];
    const recorder: ThemeStrategy = {
      detect: () => undefined,
      save: (theme) => saved.push(theme),
    };
    const { ctx } = setup({
      strategies: [recorder, themeStorageStrategy('custom')],
    });

    ctx.setTheme('dark');

    expect(saved).toEqual(['dark']);
    expect(window.localStorage.getItem('custom')).toBe('dark');
  });

  test('a strategy can push a theme through watch', () => {
    let push: (theme: string) => void = () => {};
    const { ctx } = setup({
      strategies: [
        {
          detect: () => undefined,
          watch(onChange) {
            push = onChange;
            return () => {};
          },
        },
      ],
    });

    push('forest');
    flush();
    expect(ctx.theme).toBe('forest');

    push('neon');
    flush();
    expect(ctx.theme).toBe('forest');
  });

  test('the system strategy maps the scheme to the given themes', () => {
    const strategy = themeSystemStrategy({ light: 'light', dark: 'forest' });
    const media = mockMatchMedia({ dark: true });

    expect(strategy.detect()).toBe('forest');

    media.setDarkScheme(false);
    expect(strategy.detect()).toBe('light');
  });

  test('the system strategy has no answer without matchMedia', () => {
    restoreMatchMedia();

    expect(themeSystemStrategy({ light: 'light', dark: 'dark' }).detect()).toBeUndefined();
  });

  test('the storage strategy survives a failing localStorage', () => {
    const strategy = themeStorageStrategy('theme');
    const spy = Object.getOwnPropertyDescriptor(window, 'localStorage')!;

    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('blocked');
      },
    });

    expect(strategy.detect()).toBeUndefined();
    expect(() => strategy.save?.('dark')).not.toThrow();

    Object.defineProperty(window, 'localStorage', spy);
  });
});

describe('fireEvent sanity', () => {
  test('change events reach a native select', () => {
    const { getByTestId } = render(() => <select data-testid="s" />);

    expect(() => fireEvent.change(getByTestId('s'))).not.toThrow();
  });
});
