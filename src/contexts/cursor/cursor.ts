import { makeEventListener } from '@solid-primitives/event-listener';
import { isClient } from '@solid-primitives/utils';
import { createEffect, createMemo, createSignal, onCleanup } from 'solid-js';
import {
  DEFAULT_CURSOR_BEHAVIOR,
  DEFAULT_CURSOR_CONFIG,
} from './cursor.config';
import {
  CURSOR_ATTRIBUTE,
  CURSOR_OPTIONS_ATTRIBUTE,
  type CursorConfig,
  type CursorContextValue,
  type CursorOptions,
  type ResolvedCursorConfig,
} from './cursor.types';

const FINE_POINTER = '(pointer: fine)';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const NATIVE_CURSOR_HIDDEN = 'data-custom-cursor';

type Hover = {
  readonly behavior: string;
  readonly options: CursorOptions;
  readonly target: Element | null;
};

const IDLE: Hover = {
  behavior: DEFAULT_CURSOR_BEHAVIOR,
  options: {},
  target: null,
};

function queries() {
  if (!isClient || typeof window.matchMedia !== 'function') return undefined;

  return {
    fine: window.matchMedia(FINE_POINTER),
    reduced: window.matchMedia(REDUCED_MOTION),
  };
}

function parseOptions(raw: string | null): CursorOptions {
  if (!raw) return {};

  try {
    const value: unknown = JSON.parse(raw);

    return value !== null && typeof value === 'object' && !Array.isArray(value)
      ? (value as CursorOptions)
      : {};
  } catch {
    return {};
  }
}

function readHover(marked: Element | null): Hover {
  if (!marked) return IDLE;

  return {
    behavior: marked.getAttribute(CURSOR_ATTRIBUTE) || DEFAULT_CURSOR_BEHAVIOR,
    options: parseOptions(marked.getAttribute(CURSOR_OPTIONS_ATTRIBUTE)),
    target: marked,
  };
}

export function createCursor(props: CursorConfig): CursorContextValue {
  const config: ResolvedCursorConfig = {
    get enabled() {
      return props.enabled ?? DEFAULT_CURSOR_CONFIG.enabled;
    },
    get smoothing() {
      return props.smoothing ?? DEFAULT_CURSOR_CONFIG.smoothing;
    },
    get behaviors() {
      return { ...DEFAULT_CURSOR_CONFIG.behaviors, ...props.behaviors };
    },
  };

  const media = queries();
  const isCapable = () => !!media && media.fine.matches && !media.reduced.matches;

  const [capable, setCapable] = createSignal(isCapable());
  const [hover, setHover] = createSignal<Hover>(IDLE);
  const [visible, setVisible] = createSignal(false);
  const [pressed, setPressed] = createSignal(false);

  const active = createMemo(() => config.enabled && capable());
  const definition = createMemo(
    () =>
      config.behaviors[hover().behavior] ??
      config.behaviors[DEFAULT_CURSOR_BEHAVIOR],
  );

  if (media) {
    makeEventListener(media.fine, 'change', () => setCapable(isCapable()));
    makeEventListener(media.reduced, 'change', () => setCapable(isCapable()));
  }

  if (isClient) {
    let hovered: Element | null = null;
    const observer = new MutationObserver(() => setHover(readHover(hovered)));
    onCleanup(() => observer.disconnect());

    const hoverOn = (target: Element) => {
      const marked = target.closest(`[${CURSOR_ATTRIBUTE}]`);
      if (marked === hovered) return;

      hovered = marked;
      observer.disconnect();
      if (marked) {
        observer.observe(marked, {
          attributes: true,
          attributeFilter: [CURSOR_ATTRIBUTE, CURSOR_OPTIONS_ATTRIBUTE],
        });
      }
      setHover(readHover(marked));
    };

    let pointer: { readonly x: number; readonly y: number } | undefined;
    let recheck = 0;
    onCleanup(() => cancelAnimationFrame(recheck));

    const hoverUnderPointer = () => {
      recheck = 0;
      if (!pointer || typeof document.elementFromPoint !== 'function') return;

      const under = document.elementFromPoint(pointer.x, pointer.y);
      if (under) hoverOn(under);
    };

    makeEventListener(document, 'pointerover', (event: PointerEvent) => {
      if (event.target instanceof Element) hoverOn(event.target);
    });

    makeEventListener(
      window,
      'scroll',
      () => {
        if (!recheck) recheck = requestAnimationFrame(hoverUnderPointer);
      },
      { capture: true, passive: true },
    );

    makeEventListener(window, 'pointermove', (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      setVisible(true);
    });
    makeEventListener(document.documentElement, 'pointerleave', () => {
      pointer = undefined;
      setVisible(false);
    });
    makeEventListener(window, 'pointerdown', () => setPressed(true));
    makeEventListener(window, 'pointerup', () => setPressed(false));
    makeEventListener(window, 'pointercancel', () => setPressed(false));

    createEffect(
      () => active(),
      (on) => {
        document.documentElement.toggleAttribute(NATIVE_CURSOR_HIDDEN, on);
      },
    );
    onCleanup(() =>
      document.documentElement.removeAttribute(NATIVE_CURSOR_HIDDEN),
    );
  }

  return {
    config,
    get active() {
      return active();
    },
    get visible() {
      return visible();
    },
    get pressed() {
      return pressed();
    },
    get behavior() {
      return hover().behavior;
    },
    get options() {
      return hover().options;
    },
    get target() {
      return hover().target;
    },
    get definition() {
      return definition();
    },
  };
}
