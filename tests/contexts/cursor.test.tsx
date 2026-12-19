import { fireEvent, render } from '@solidjs/testing-library';
import { flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import {
  CursorProvider,
  DEFAULT_CURSOR_BEHAVIORS,
  useCursor,
  type CursorBehavior,
  type CursorConfig,
  type CursorContextValue,
} from '@/contexts';
import { mockMatchMedia, restoreMatchMedia } from '../helpers/match-media';

function setup(config: CursorConfig = {}) {
  let ctx!: CursorContextValue;

  function Capture() {
    ctx = useCursor();
    return (
      <>
        <a href="#a" data-cursor="frame" data-testid="frame">
          <span data-testid="inner">frame</span>
        </a>
        <p
          data-cursor="underline"
          data-cursor-options='{"thickness":6}'
          data-testid="underline"
        >
          underline
        </p>
        <p data-cursor="unknown" data-testid="unknown">
          unknown
        </p>
        <p data-cursor="broken" data-cursor-options="{nope" data-testid="broken">
          broken
        </p>
        <p data-testid="plain">plain</p>
      </>
    );
  }

  const view = render(() => (
    <CursorProvider {...config}>
      <Capture />
    </CursorProvider>
  ));

  return { ctx, ...view };
}

beforeEach(() => {
  mockMatchMedia();
});

afterEach(() => {
  restoreMatchMedia();
  document.documentElement.removeAttribute('data-custom-cursor');
});

describe('CursorProvider activation', () => {
  test('is active with a fine pointer and hides the native cursor', () => {
    const { ctx } = setup();
    flush();

    expect(ctx.active).toBe(true);
    expect(document.documentElement).toHaveAttribute('data-custom-cursor');
  });

  test('is inactive without a fine pointer (touch)', () => {
    mockMatchMedia({ fine: false });

    const { ctx } = setup();
    flush();

    expect(ctx.active).toBe(false);
    expect(document.documentElement).not.toHaveAttribute('data-custom-cursor');
  });

  test('is inactive when the user prefers reduced motion', () => {
    mockMatchMedia({ reduced: true });

    expect(setup().ctx.active).toBe(false);
  });

  test('is inactive when matchMedia does not exist', () => {
    restoreMatchMedia();

    expect(setup().ctx.active).toBe(false);
  });

  test('enabled: false turns it off', () => {
    const { ctx } = setup({ enabled: false });
    flush();

    expect(ctx.active).toBe(false);
    expect(document.documentElement).not.toHaveAttribute('data-custom-cursor');
  });

  test('follows the media queries when they change', () => {
    const media = mockMatchMedia();
    const { ctx } = setup();
    flush();
    expect(ctx.active).toBe(true);

    media.setFinePointer(false);
    flush();
    expect(ctx.active).toBe(false);
    expect(document.documentElement).not.toHaveAttribute('data-custom-cursor');

    media.setFinePointer(true);
    media.setReducedMotion(true);
    flush();
    expect(ctx.active).toBe(false);
  });

  test('restores the native cursor on unmount', () => {
    const { unmount } = setup();
    flush();

    unmount();

    expect(document.documentElement).not.toHaveAttribute('data-custom-cursor');
  });
});

describe('CursorProvider hover', () => {
  test('starts on the default behavior with no target', () => {
    const { ctx } = setup();

    expect(ctx.behavior).toBe('default');
    expect(ctx.options).toEqual({});
    expect(ctx.target).toBeNull();
    expect(ctx.definition).toBe(DEFAULT_CURSOR_BEHAVIORS.default);
  });

  test('switches behavior and target while hovering a marked element, then back', () => {
    const { ctx, getByTestId } = setup();

    fireEvent.pointerOver(getByTestId('frame'));
    flush();
    expect(ctx.behavior).toBe('frame');
    expect(ctx.target).toBe(getByTestId('frame'));
    expect(ctx.definition).toBe(DEFAULT_CURSOR_BEHAVIORS.frame);

    fireEvent.pointerOver(getByTestId('plain'));
    flush();
    expect(ctx.behavior).toBe('default');
    expect(ctx.target).toBeNull();
  });

  test('uses the closest marked ancestor', () => {
    const { ctx, getByTestId } = setup();

    fireEvent.pointerOver(getByTestId('inner'));
    flush();

    expect(ctx.behavior).toBe('frame');
    expect(ctx.target).toBe(getByTestId('frame'));
  });

  test('reads the options of the element', () => {
    const { ctx, getByTestId } = setup();

    fireEvent.pointerOver(getByTestId('underline'));
    flush();

    expect(ctx.behavior).toBe('underline');
    expect(ctx.options).toEqual({ thickness: 6 });
  });

  test('ignores options that are not valid JSON', () => {
    const { ctx, getByTestId } = setup();

    fireEvent.pointerOver(getByTestId('broken'));
    flush();

    expect(ctx.options).toEqual({});
  });

  test('follows an attribute change on the hovered element', async () => {
    const { ctx, getByTestId } = setup();
    const element = getByTestId('frame');

    fireEvent.pointerOver(element);
    element.setAttribute('data-cursor', 'underline');
    element.setAttribute('data-cursor-options', '{"offset":10}');
    await Promise.resolve();
    flush();

    expect(ctx.behavior).toBe('underline');
    expect(ctx.options).toEqual({ offset: 10 });
  });

  test('an unknown behavior falls back to the default one', () => {
    const { ctx, getByTestId } = setup();

    fireEvent.pointerOver(getByTestId('unknown'));
    flush();

    expect(ctx.behavior).toBe('unknown');
    expect(ctx.definition).toBe(DEFAULT_CURSOR_BEHAVIORS.default);
  });

  test('a behavior can be overridden while the others stay built-in', () => {
    const highlight: CursorBehavior<{ thickness?: number; offset?: number }> = {
      class: 'bg-yellow-300',
      box: ({ rect }) => ({
        x: rect?.left ?? 0,
        y: rect?.top ?? 0,
        width: 10,
        height: 10,
        radius: 0,
      }),
    };
    const { ctx, getByTestId } = setup({ behaviors: { underline: highlight } });

    fireEvent.pointerOver(getByTestId('underline'));
    flush();
    expect(ctx.definition).toBe(highlight);

    fireEvent.pointerOver(getByTestId('frame'));
    flush();
    expect(ctx.definition).toBe(DEFAULT_CURSOR_BEHAVIORS.frame);
  });
});

describe('CursorProvider pointer state', () => {
  test('is visible once the pointer moves and hidden when it leaves the page', () => {
    const { ctx } = setup();
    expect(ctx.visible).toBe(false);

    fireEvent.pointerMove(window);
    flush();
    expect(ctx.visible).toBe(true);

    fireEvent.pointerLeave(document.documentElement);
    flush();
    expect(ctx.visible).toBe(false);
  });

  test('tracks the pressed state', () => {
    const { ctx } = setup();

    fireEvent.pointerDown(window);
    flush();
    expect(ctx.pressed).toBe(true);

    fireEvent.pointerUp(window);
    flush();
    expect(ctx.pressed).toBe(false);
  });
});

describe('useCursor', () => {
  test('throws outside a provider', () => {
    function Bad() {
      useCursor();
      return null;
    }

    expect(() => render(() => <Bad />)).toThrow(/no provider/i);
  });
});
