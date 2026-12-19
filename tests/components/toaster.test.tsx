import { fireEvent, render } from '@solidjs/testing-library';
import { flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import {
  I18nProvider,
  ToastProvider,
  useToast,
  type ToastConfig,
  type ToastContextValue,
} from '@/contexts';

function setup(config: ToastConfig = {}) {
  let ctx!: ToastContextValue;

  function Capture() {
    ctx = useToast();
    return null;
  }

  window.localStorage.setItem('locale', 'en');

  const view = render(() => (
    <I18nProvider>
      <ToastProvider {...config}>
        <Capture />
      </ToastProvider>
    </I18nProvider>
  ));

  return { ctx, ...view };
}

beforeEach(() => {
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

  test('gives each type its own rule, without any shadow', () => {
    const { ctx, getByText } = setup();

    ctx.info('Info');
    ctx.success('Success');
    ctx.error('Error');
    flush();

    const info = getByText('Info').parentElement!;
    const success = getByText('Success').parentElement!;
    const error = getByText('Error').parentElement!;

    expect(info).toHaveClass('before:bg-foreground');
    expect(success).toHaveClass('before:bg-success');
    expect(error).toHaveClass('before:bg-danger');

    for (const toast of [info, success, error]) {
      expect(toast).toHaveClass('text-foreground');
      expect(toast.className).not.toMatch(/shadow/);
    }
  });

  test('tints a success or an error toast with the color of the theme', () => {
    const { ctx, getByText } = setup();

    ctx.info('Info');
    ctx.success('Success');
    ctx.error('Error');
    flush();

    expect(getByText('Info').parentElement).toHaveClass('bg-surface', 'border-border');
    expect(getByText('Success').parentElement).toHaveClass(
      'border-success/40',
      'bg-[color-mix(in_srgb,var(--color-success)_14%,var(--color-surface))]',
    );
    expect(getByText('Error').parentElement).toHaveClass(
      'border-danger/40',
      'bg-[color-mix(in_srgb,var(--color-danger)_14%,var(--color-surface))]',
    );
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
