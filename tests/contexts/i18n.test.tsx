import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library';
import { flatten } from '@solid-primitives/i18n';
import { flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { LanguageSelect } from '@/components';
import {
  I18nProvider,
  LOCALES,
  LOCALE_LIST,
  REFERENCE_LOCALE,
  useI18n,
  type I18nConfig,
  type I18nContextValue,
} from '@/contexts';

function setup(config: I18nConfig = {}) {
  let ctx!: I18nContextValue;

  function Capture() {
    ctx = useI18n();
    return <p data-testid="title">{ctx.t('home.title')}</p>;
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

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.lang = '';
  mockBrowserLanguages([]);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('locale files', () => {
  test('discovers every JSON file of src/locales', () => {
    expect(LOCALE_LIST).toEqual([
      { code: 'en', name: 'English' },
      { code: 'fr', name: 'Français' },
    ]);
  });

  test.each(Object.keys(LOCALES))(
    '%s has exactly the keys of the reference language',
    (code) => {
      const expected = Object.keys(flatten(LOCALES[REFERENCE_LOCALE])).sort();

      expect(Object.keys(flatten(LOCALES[code])).sort()).toEqual(expected);
    },
  );
});

describe('I18nProvider', () => {
  test('starts in the default language (French)', () => {
    const { ctx, getByTestId } = setup();

    expect(ctx.locale).toBe('fr');
    expect(getByTestId('title')).toHaveTextContent('Bonjour');
  });

  test('interpolates variables', () => {
    const { ctx } = setup();

    expect(ctx.t('home.greeting', { name: 'Marc' })).toBe('Bienvenue, Marc !');
  });

  test('switches language reactively', () => {
    const { ctx, getByTestId } = setup();

    ctx.setLocale('en');
    flush();

    expect(ctx.locale).toBe('en');
    expect(getByTestId('title')).toHaveTextContent('Hello');
    expect(ctx.t('home.greeting', { name: 'Marc' })).toBe('Welcome, Marc!');
  });

  test('ignores an unknown language', () => {
    const { ctx } = setup();

    ctx.setLocale('xx');
    flush();

    expect(ctx.locale).toBe('fr');
    expect(window.localStorage.getItem('locale')).toBeNull();
  });

  test('remembers the choice and restores it', () => {
    const first = setup();
    first.ctx.setLocale('en');
    flush();
    expect(window.localStorage.getItem('locale')).toBe('en');
    first.unmount();

    const second = setup();

    expect(second.ctx.locale).toBe('en');
  });

  test('ignores an unknown stored language', () => {
    window.localStorage.setItem('locale', 'xx');

    expect(setup().ctx.locale).toBe('fr');
  });

  test('uses the browser language when nothing is stored', () => {
    mockBrowserLanguages(['de-DE', 'en-GB']);

    expect(setup().ctx.locale).toBe('en');
  });

  test('a stored choice wins over the browser language', () => {
    mockBrowserLanguages(['en-US']);
    window.localStorage.setItem('locale', 'fr');

    expect(setup().ctx.locale).toBe('fr');
  });

  test('defaultLocale applies when the browser offers nothing known', () => {
    mockBrowserLanguages(['de']);

    expect(setup({ defaultLocale: 'en' }).ctx.locale).toBe('en');
  });

  test('follows a language change made in another tab', () => {
    const { ctx, getByTestId } = setup();

    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'locale',
        newValue: 'en',
        storageArea: window.localStorage,
      }),
    );
    flush();

    expect(ctx.locale).toBe('en');
    expect(getByTestId('title')).toHaveTextContent('Hello');
  });

  test('keeps <html lang> in sync', () => {
    const { ctx } = setup();
    flush();
    expect(document.documentElement.lang).toBe('fr');

    ctx.setLocale('en');
    flush();

    expect(document.documentElement.lang).toBe('en');
  });

  test('a missing key is shown as the key, never blank', () => {
    const { ctx } = setup();

    expect(ctx.t('nope.missing' as never)).toBe('nope.missing');
  });

  test('useI18n throws outside a provider', () => {
    function Bad() {
      useI18n();
      return null;
    }

    expect(() => render(() => <Bad />)).toThrow(/no provider/i);
  });
});

describe('<LanguageSelect />', () => {
  afterEach(cleanup);

  function renderSelect() {
    function Title() {
      return <p data-testid="title">{useI18n().t('home.title')}</p>;
    }

    return render(() => (
      <I18nProvider>
        <LanguageSelect />
        <Title />
      </I18nProvider>
    ));
  }

  function openSelect(name: RegExp) {
    fireEvent.keyDown(screen.getByRole('button', { name }), { key: 'Enter' });
    flush();
  }

  test('is labelled and lists every language with its own name', () => {
    renderSelect();
    openSelect(/Langue/);

    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'English',
      'Français',
    ]);
  });

  test('selects the current language', () => {
    window.localStorage.setItem('locale', 'en');

    renderSelect();

    expect(screen.getByRole('button', { name: /Language/ })).toHaveTextContent(
      'English',
    );
  });

  test('changing the selection translates the page', () => {
    const { getByTestId } = renderSelect();
    openSelect(/Langue/);

    fireEvent.pointerUp(screen.getByRole('option', { name: 'English' }), {
      pointerType: 'mouse',
    });
    flush();

    expect(getByTestId('title')).toHaveTextContent('Hello');
    expect(screen.getByRole('button', { name: /Language/ })).toHaveTextContent(
      'English',
    );
    expect(window.localStorage.getItem('locale')).toBe('en');
  });
});
