import { fireEvent, render } from '@solidjs/testing-library';
import { flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import {
  I18nProvider,
  ToastProvider,
  useToast,
  useI18n,
  type I18nContextValue,
  type ToastConfig,
  type ToastContextValue,
} from '@/contexts';

function setup(config: ToastConfig = {}) {
  let ctx!: ToastContextValue;
  let i18n!: I18nContextValue;

  function Capture() {
    ctx = useToast();
    i18n = useI18n();
    return null;
  }

  const view = render(() => (
    <I18nProvider>
      <ToastProvider {...config}>
        <Capture />
      </ToastProvider>
    </I18nProvider>
  ));

  return {
    ctx,
    get i18n() {
      return i18n;
    },
    ...view,
  };
}

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('locale', 'en');
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('<Toaster />', () => {
  test('renders nothing when there is no toast', () => {
    const { queryByRole } = setup();
    expect(queryByRole('status')).not.toBeInTheDocument();
    expect(queryByRole('alert')).not.toBeInTheDocument();
  });

  test('shows a toast as a status message', () => {
    const { ctx, getByRole } = setup();

    ctx.success('Saved');
    flush();

    expect(getByRole('status')).toHaveTextContent('Saved');
  });

  test('announces errors with the alert role', () => {
    const { ctx, getByRole } = setup();

    ctx.error('Something broke');
    flush();

    expect(getByRole('alert')).toHaveTextContent('Something broke');
  });

  test('translates a message given as a translation key', () => {
    const { ctx, getByRole } = setup();

    ctx.info({ key: 'home.greeting', args: { name: 'Marc' } });
    flush();

    expect(getByRole('status')).toHaveTextContent('Welcome, Marc!');
  });

  test('a translated toast follows the language change', () => {
    const setupResult = setup();
    const { ctx, getByRole } = setupResult;

    ctx.info({ key: 'home.title' }, { duration: 0 });
    flush();
    expect(getByRole('status')).toHaveTextContent('Hello');

    setupResult.i18n.setLocale('fr');
    flush();

    expect(getByRole('status')).toHaveTextContent('Bonjour');
  });

  test('the close button label is translated', () => {
    const setupResult = setup();
    const { ctx, getByRole } = setupResult;

    ctx.info('Hi', { duration: 0 });
    flush();
    expect(getByRole('button', { name: 'Close' })).toBeInTheDocument();

    setupResult.i18n.setLocale('fr');
    flush();

    expect(getByRole('button', { name: 'Fermer' })).toBeInTheDocument();
  });

  test('stacks several toasts', () => {
    const { ctx, getAllByRole } = setup();

    ctx.info('one');
    ctx.info('two');
    flush();

    expect(getAllByRole('status')).toHaveLength(2);
  });

  test('the close button dismisses the toast', () => {
    const { ctx, getByRole, queryByRole } = setup();

    ctx.info('Close me', { duration: 0 });
    flush();
    fireEvent.click(getByRole('button', { name: 'Close' }));
    flush();

    expect(queryByRole('status')).not.toBeInTheDocument();
  });

  test('is bottom-right by default and follows the position option', () => {
    const { container } = setup();
    const stack = container.querySelector('[aria-live]')!;
    expect(stack).toHaveClass('bottom-4', 'right-4');

    const other = setup({ position: 'top-left' });
    const otherStack = other.container.querySelector('[aria-live]')!;
    expect(otherStack).toHaveClass('top-4', 'left-4');
  });

  test('dismissible: false hides the close button', () => {
    const { ctx, queryByRole } = setup({ dismissible: false });

    ctx.info('No button', { duration: 0 });
    flush();

    expect(queryByRole('status')).toBeInTheDocument();
    expect(queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });

  test('a toast disappears once its duration elapses', () => {
    const { ctx, queryByRole } = setup();

    ctx.info('Temporary', { duration: 2000 });
    flush();
    expect(queryByRole('status')).toBeInTheDocument();

    vi.advanceTimersByTime(2000);
    flush();
    expect(queryByRole('status')).not.toBeInTheDocument();
  });
});
