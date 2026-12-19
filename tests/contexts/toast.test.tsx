import { render } from '@solidjs/testing-library';
import { flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import {
  DEFAULT_TOAST_CONFIG,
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
  window.localStorage.clear();
  window.localStorage.setItem('locale', 'en');
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('ToastProvider / useToast', () => {
  test('show adds an info toast with the default duration', () => {
    const { ctx } = setup();

    const id = ctx.show('Hello');
    flush();

    expect(ctx.toasts.items).toHaveLength(1);
    expect(ctx.toasts.items[0]).toMatchObject({
      id,
      message: 'Hello',
      type: 'info',
      duration: 4000,
    });
  });

  test('info, success and error set the type', () => {
    const { ctx } = setup();

    ctx.info('i');
    ctx.success('s');
    ctx.error('e');
    flush();

    expect(ctx.toasts.items.map((t) => t.type)).toEqual([
      'info',
      'success',
      'error',
    ]);
  });

  test('each toast gets a unique id', () => {
    const { ctx } = setup();
    expect(ctx.info('a')).not.toBe(ctx.info('b'));
  });

  test('dismisses itself after its duration', () => {
    const { ctx } = setup();

    ctx.info('Bye', { duration: 1000 });
    flush();
    expect(ctx.toasts.items).toHaveLength(1);

    vi.advanceTimersByTime(999);
    flush();
    expect(ctx.toasts.items).toHaveLength(1);

    vi.advanceTimersByTime(1);
    flush();
    expect(ctx.toasts.items).toHaveLength(0);
  });

  test('duration 0 keeps the toast until dismissed', () => {
    const { ctx } = setup();

    const id = ctx.info('Sticky', { duration: 0 });
    vi.advanceTimersByTime(60_000);
    flush();
    expect(ctx.toasts.items).toHaveLength(1);

    ctx.dismiss(id);
    flush();
    expect(ctx.toasts.items).toHaveLength(0);
  });

  test('dismiss removes only the targeted toast and cancels its timer', () => {
    const { ctx } = setup();

    const a = ctx.info('a');
    ctx.info('b');
    ctx.dismiss(a);
    flush();

    expect(ctx.toasts.items.map((t) => t.message)).toEqual(['b']);
    expect(vi.getTimerCount()).toBe(1);
  });

  test('clear removes every toast and timer', () => {
    const { ctx } = setup();

    ctx.info('a');
    ctx.error('b', { duration: 0 });
    ctx.clear();
    flush();

    expect(ctx.toasts.items).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  test('defaultDuration configures the provider-wide delay', () => {
    const { ctx } = setup({ defaultDuration: 1000 });

    ctx.info('Configured');
    flush();
    expect(ctx.toasts.items[0]?.duration).toBe(1000);

    vi.advanceTimersByTime(1000);
    flush();
    expect(ctx.toasts.items).toHaveLength(0);
  });

  test('a toast duration overrides the provider default', () => {
    const { ctx } = setup({ defaultDuration: 1000 });

    ctx.info('Custom', { duration: 5000 });
    flush();

    vi.advanceTimersByTime(1000);
    flush();
    expect(ctx.toasts.items).toHaveLength(1);

    vi.advanceTimersByTime(4000);
    flush();
    expect(ctx.toasts.items).toHaveLength(0);
  });

  test('exposes the config with defaults applied', () => {
    const { ctx } = setup();
    expect(ctx.config).toEqual(DEFAULT_TOAST_CONFIG);

    const custom = setup({ maxToasts: 2, position: 'top-center' });
    expect(custom.ctx.config).toEqual({
      ...DEFAULT_TOAST_CONFIG,
      maxToasts: 2,
      position: 'top-center',
    });
  });

  test('maxToasts drops the oldest toast and cancels its timer', () => {
    const { ctx } = setup({ maxToasts: 2 });

    ctx.info('a');
    ctx.info('b');
    ctx.info('c');
    flush();

    expect(ctx.toasts.items.map((t) => t.message)).toEqual(['b', 'c']);
    expect(vi.getTimerCount()).toBe(2);
  });

  test('maxToasts: 0 means unlimited', () => {
    const { ctx } = setup({ maxToasts: 0 });

    for (let i = 0; i < 20; i++) ctx.info(String(i));
    flush();

    expect(ctx.toasts.items).toHaveLength(20);
  });

  test('providers do not share toasts', () => {
    const first = setup();
    const second = setup();

    first.ctx.info('only in first');
    flush();

    expect(first.ctx.toasts.items).toHaveLength(1);
    expect(second.ctx.toasts.items).toHaveLength(0);
  });

  test('pending timers are cancelled when the provider is unmounted', () => {
    const { ctx, unmount } = setup();

    ctx.info('pending');
    expect(vi.getTimerCount()).toBe(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  test('useToast throws outside a provider', () => {
    expect(() =>
      render(() => {
        useToast();
        return null;
      }),
    ).toThrow();
  });
});
