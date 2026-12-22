import { makeEventListener } from '@solid-primitives/event-listener';
import { createEffect, onCleanup, Show } from 'solid-js';
import { useCursor } from '@/contexts/cursor/cursor.context';
import type { CursorBox } from '@/contexts/cursor/behaviors/cursor-behavior';

const SETTLED_AT = 0.1;

function approach(from: number, to: number, factor: number) {
  return from + (to - from) * factor;
}

function approachBox(from: CursorBox, to: CursorBox, factor: number): CursorBox {
  return {
    x: approach(from.x, to.x, factor),
    y: approach(from.y, to.y, factor),
    width: approach(from.width, to.width, factor),
    height: approach(from.height, to.height, factor),
    radius: approach(from.radius, to.radius, factor),
  };
}

function isSettled(a: CursorBox, b: CursorBox) {
  return (
    Math.abs(a.x - b.x) < SETTLED_AT &&
    Math.abs(a.y - b.y) < SETTLED_AT &&
    Math.abs(a.width - b.width) < SETTLED_AT &&
    Math.abs(a.height - b.height) < SETTLED_AT &&
    Math.abs(a.radius - b.radius) < SETTLED_AT
  );
}

function CursorShape() {
  const cursor = useCursor();
  let root!: HTMLDivElement;
  let frame = 0;
  let pointer = { x: 0, y: 0 };
  let current: CursorBox | undefined;

  const tick = () => {
    const element = cursor.target?.isConnected ? cursor.target : undefined;
    const goal = cursor.definition.box({
      pointer,
      element,
      rect: element?.getBoundingClientRect(),
      options: cursor.options,
    });
    const smoothing = Math.min(1, Math.max(0.01, cursor.config.smoothing));

    current = current ? approachBox(current, goal, smoothing) : goal;

    root.style.width = `${current.width}px`;
    root.style.height = `${current.height}px`;
    root.style.borderRadius = `${current.radius}px`;
    root.style.transform = `translate3d(${current.x - current.width / 2}px, ${current.y - current.height / 2}px, 0)`;

    frame = element === undefined && isSettled(current, goal) ? 0 : requestAnimationFrame(tick);
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  makeEventListener(window, 'pointermove', (event: PointerEvent) => {
    pointer = { x: event.clientX, y: event.clientY };
    schedule();
  });
  makeEventListener(window, 'scroll', schedule, { capture: true, passive: true });
  makeEventListener(window, 'resize', schedule);

  createEffect(
    () => ({
      target: cursor.target,
      behavior: cursor.behavior,
      options: cursor.options,
    }),
    schedule,
  );

  onCleanup(() => cancelAnimationFrame(frame));

  return (
    <div
      ref={root}
      aria-hidden="true"
      class={[
        'pointer-events-none fixed top-0 left-0 z-[9999] transition-[opacity,scale] duration-200 ease-out [view-transition-name:cursor]',
        cursor.definition.class,
        cursor.visible ? 'opacity-100' : 'opacity-0',
        cursor.pressed ? 'scale-90' : 'scale-100',
      ]}
    />
  );
}

export function Cursor() {
  const cursor = useCursor();

  return (
    <Show when={cursor.active}>
      <CursorShape />
    </Show>
  );
}
