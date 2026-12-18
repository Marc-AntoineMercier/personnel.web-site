import { render } from '@solidjs/testing-library';
import { flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import {
  I18nProvider,
  browserStrategy,
  cookieStrategy,
  fixedStrategy,
  queryStrategy,
  storageStrategy,
  useI18n,
  type I18nConfig,
  type I18nContextValue,
  type LocaleStrategy,
} from '@/contexts';

function setup(config: I18nConfig = {}) {
  let ctx!: I18nContextValue;

  function Capture() {
    ctx = useI18n();
    return null;
  }

  const view = render(() => (
    <I18nProvider {...config}>
      <Capture />
    </I18nProvider>
  ));

  return { ctx, ...view };
}

function mockBrowserLanguages(languages: string[]) {
  vi.spyOn(window.navigator, 'languages', 'get').mockReturnValue(languages);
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

function clearCookie(name: string) {
  document.cookie = `${name}=; path=/; max-age=0`;
}

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
  clearCookie('locale');
  mockBrowserLanguages([]);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fixedStrategy', () => {
  test('always answers with its language', () => {
    expect(fixedStrategy('en').detect()).toBe('en');
  });
});

describe('browserStrategy', () => {
  test('picks the first language the site has', () => {
    mockBrowserLanguages(['de-DE', 'en-GB', 'fr']);

    expect(browserStrategy().detect()).toBe('en');
  });

  test('falls back from a regional tag to its base language', () => {
    mockBrowserLanguages(['fr-CA']);

    expect(browserStrategy().detect()).toBe('fr');
  });

  test('passes the hand when nothing matches', () => {
    mockBrowserLanguages(['de', 'ja']);

    expect(browserStrategy().detect()).toBeUndefined();
  });
});

describe('storageStrategy', () => {
  test('saves then detects the raw code', () => {
    const strategy = storageStrategy('locale');

    expect(strategy.detect()).toBeUndefined();
    strategy.save?.('en');

    expect(window.localStorage.getItem('locale')).toBe('en');
    expect(strategy.detect()).toBe('en');
  });

  test('watches changes made in another tab, for its own key only', () => {
    const onChange = vi.fn();
    const stop = storageStrategy('locale').watch?.(onChange);

    storageEvent('other', 'en');
    storageEvent('locale', null);
    expect(onChange).not.toHaveBeenCalled();

    storageEvent('locale', 'en');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('en');

    stop?.();
    storageEvent('locale', 'fr');
    expect(onChange).toHaveBeenCalledOnce();
  });
});

describe('queryStrategy', () => {
  test('reads the language from the URL', () => {
    window.history.replaceState(null, '', '/?lang=en');

    expect(queryStrategy('lang').detect()).toBe('en');
  });

  test('passes the hand without the parameter', () => {
    expect(queryStrategy('lang').detect()).toBeUndefined();
  });
});

describe('cookieStrategy', () => {
  test('saves then detects through a cookie', () => {
    const strategy = cookieStrategy('locale');

    expect(strategy.detect()).toBeUndefined();
    strategy.save?.('en');

    expect(document.cookie).toContain('locale=en');
    expect(strategy.detect()).toBe('en');
  });
});

describe('I18nProvider with strategies', () => {
  test('the first strategy that answers wins', () => {
    window.history.replaceState(null, '', '/?lang=en');
    window.localStorage.setItem('locale', 'fr');

    const { ctx } = setup({
      strategies: [queryStrategy('lang'), storageStrategy('locale')],
    });

    expect(ctx.locale).toBe('en');
  });

  test('skips a strategy that answers with an unknown language', () => {
    window.history.replaceState(null, '', '/?lang=xx');
    window.localStorage.setItem('locale', 'en');

    const { ctx } = setup({
      strategies: [queryStrategy('lang'), storageStrategy('locale')],
    });

    expect(ctx.locale).toBe('en');
  });

  test('falls back to defaultLocale when no strategy answers', () => {
    const { ctx } = setup({ strategies: [], defaultLocale: 'en' });

    expect(ctx.locale).toBe('en');
  });

  test('uses stored then browser language by default', () => {
    mockBrowserLanguages(['en']);
    expect(setup().ctx.locale).toBe('en');

    window.localStorage.setItem('locale', 'fr');
    expect(setup().ctx.locale).toBe('fr');
  });

  test('saves the choice on every strategy that can save', () => {
    const save = vi.fn();
    const { ctx } = setup({
      strategies: [
        storageStrategy('locale'),
        cookieStrategy('locale'),
        { detect: () => undefined, save },
        fixedStrategy('fr'),
      ],
    });

    ctx.setLocale('en');
    flush();

    expect(window.localStorage.getItem('locale')).toBe('en');
    expect(document.cookie).toContain('locale=en');
    expect(save).toHaveBeenCalledExactlyOnceWith('en');
  });

  test('works with a custom strategy: detect, save and watch', () => {
    let push!: (locale: string) => void;
    const stop = vi.fn();
    const save = vi.fn();
    const custom: LocaleStrategy = {
      detect: () => 'en',
      save,
      watch(onChange) {
        push = onChange;
        return stop;
      },
    };

    const { ctx, unmount } = setup({ strategies: [custom] });
    expect(ctx.locale).toBe('en');

    push('fr');
    flush();
    expect(ctx.locale).toBe('fr');
    expect(save).not.toHaveBeenCalled();

    push('xx');
    flush();
    expect(ctx.locale).toBe('fr');

    unmount();
    expect(stop).toHaveBeenCalledOnce();
  });

  test('stops watching on unmount', () => {
    const { ctx, unmount } = setup();
    unmount();

    storageEvent('locale', 'en');
    flush();

    expect(ctx.locale).toBe('fr');
  });
});
