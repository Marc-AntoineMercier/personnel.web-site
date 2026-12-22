import { fireEvent, render } from '@solidjs/testing-library';
import { flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { CursorProvider, type CursorConfig } from '@/contexts';
import { cursor } from '@/directives';
import { mockMatchMedia, restoreMatchMedia } from '../helpers/match-media';

let frames: FrameRequestCallback[] = [];

function runFrames() {
  const pending = frames;
  frames = [];
  for (const callback of pending) callback(0);
}

function underPointer(element: Element | null) {
  Object.defineProperty(document, 'elementFromPoint', {
    configurable: true,
    value: () => element,
  });
}

function setup(config: CursorConfig = {}) {
  const view = render(() => (
    <CursorProvider smoothing={1} {...config}>
      <a href="#a" ref={cursor({ behavior: 'frame' })}>
        frame
      </a>
      <p ref={cursor({ behavior: 'underline', thickness: 4, offset: 2 })}>text</p>
    </CursorProvider>
  ));

  const shape = () => view.container.querySelector<HTMLElement>('[aria-hidden="true"]');

  function place(element: HTMLElement, left: number, top: number, width: number, height: number) {
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top,
      toJSON: () => ({}),
    });
  }

  return { ...view, shape, place };
}

beforeEach(() => {
  frames = [];
  mockMatchMedia();
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.push(callback);
    return frames.length;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  restoreMatchMedia();
  document.documentElement.removeAttribute('data-custom-cursor');
  Reflect.deleteProperty(document, 'elementFromPoint');
});

describe('<Cursor />', () => {
  test('renders nothing without a fine pointer', () => {
    mockMatchMedia({ fine: false });

    expect(setup().shape()).toBeNull();
  });

  test('renders a single cursor element', () => {
    const { container } = setup();

    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(1);
  });

  test('renders a hidden decorative element', () => {
    const { shape } = setup();
    flush();

    expect(shape()).toHaveAttribute('aria-hidden', 'true');
    expect(shape()).toHaveClass('opacity-0');
  });

  test('is a small dot that follows the pointer', () => {
    const { shape } = setup();

    fireEvent.pointerMove(window, { clientX: 120, clientY: 80 });
    flush();
    runFrames();

    expect(shape()).toHaveClass('opacity-100');
    expect(shape()).toHaveStyle({ width: '14px', height: '14px' });
    expect(shape()!.style.transform).toBe('translate3d(113px, 73px, 0px)');
  });

  test('frames the hovered element', () => {
    const { shape, place, getByText } = setup();
    const link = getByText('frame');
    place(link, 100, 50, 200, 40);

    fireEvent.pointerOver(link);
    flush();
    runFrames();

    expect(shape()).toHaveClass('border-2');
    expect(shape()).toHaveStyle({ width: '216px', height: '56px' });
    expect(shape()!.style.transform).toBe('translate3d(92px, 42px, 0px)');
  });

  test('turns into an underline under the hovered element', () => {
    const { shape, place, getByText } = setup();
    const text = getByText('text');
    place(text, 10, 10, 120, 20);

    fireEvent.pointerOver(text);
    flush();
    runFrames();

    expect(shape()).toHaveStyle({ width: '120px', height: '4px' });
    expect(shape()!.style.transform).toBe('translate3d(10px, 32px, 0px)');
  });

  test('goes back to the dot when leaving the element', () => {
    const { shape, place, getByText } = setup();
    const link = getByText('frame');
    place(link, 100, 50, 200, 40);

    fireEvent.pointerOver(link);
    flush();
    runFrames();
    fireEvent.pointerOver(document.body);
    flush();
    runFrames();

    expect(shape()).toHaveStyle({ width: '14px', height: '14px' });
  });

  test('keeps framing the element when the page scrolls', () => {
    const { shape, place, getByText } = setup();
    const link = getByText('frame');
    place(link, 100, 50, 200, 40);
    fireEvent.pointerOver(link);
    flush();
    runFrames();

    place(link, 100, 20, 200, 40);
    fireEvent.scroll(window);
    runFrames();

    expect(shape()!.style.transform).toBe('translate3d(92px, 12px, 0px)');
  });

  test('keeps framing the element when it changes size under a still pointer', () => {
    const { shape, place, getByText } = setup();
    const link = getByText('frame');
    place(link, 100, 50, 200, 40);
    fireEvent.pointerOver(link);
    flush();
    runFrames();
    runFrames();

    place(link, 100, 50, 300, 60);
    runFrames();

    expect(shape()).toHaveStyle({ width: '316px', height: '76px' });
  });

  test('hands the frame to the element that scrolls under a still pointer', () => {
    const { shape, place, getByText } = setup();
    const link = getByText('frame');
    const text = getByText('text');
    place(link, 100, 50, 200, 40);
    place(text, 100, 50, 120, 20);
    fireEvent.pointerMove(window, { clientX: 150, clientY: 60 });
    fireEvent.pointerOver(link);
    flush();
    runFrames();

    underPointer(text);
    fireEvent.scroll(window);
    runFrames();
    flush();
    runFrames();

    expect(shape()).toHaveStyle({ width: '120px', height: '4px' });
  });

  test('goes back to the dot when the element scrolls away from under the pointer', () => {
    const { shape, place, getByText } = setup();
    const link = getByText('frame');
    place(link, 100, 50, 200, 40);
    fireEvent.pointerMove(window, { clientX: 150, clientY: 60 });
    fireEvent.pointerOver(link);
    flush();
    runFrames();

    underPointer(document.body);
    fireEvent.scroll(window);
    runFrames();
    flush();
    runFrames();

    expect(shape()).toHaveStyle({ width: '14px', height: '14px' });
  });

  test('keeps its frame when nothing can be read under the pointer', () => {
    const { shape, place, getByText } = setup();
    const link = getByText('frame');
    place(link, 100, 50, 200, 40);
    fireEvent.pointerMove(window, { clientX: 150, clientY: 60 });
    fireEvent.pointerOver(link);
    flush();
    runFrames();

    underPointer(null);
    fireEvent.scroll(window);
    runFrames();
    flush();
    runFrames();

    expect(shape()).toHaveStyle({ width: '216px', height: '56px' });
  });

  test('stops measuring once the pointer leaves the element', () => {
    const { place, getByText } = setup();
    const link = getByText('frame');
    place(link, 100, 50, 200, 40);
    fireEvent.pointerOver(link);
    flush();
    runFrames();
    fireEvent.pointerOver(document.body);
    flush();
    runFrames();
    runFrames();

    expect(frames).toHaveLength(0);
  });

  test('moves smoothly towards its goal instead of jumping', () => {
    const { shape } = setup({ smoothing: 0.5 });

    fireEvent.pointerMove(window, { clientX: 100, clientY: 0 });
    flush();
    runFrames();
    expect(shape()!.style.transform).toBe('translate3d(93px, -7px, 0px)');

    fireEvent.pointerMove(window, { clientX: 200, clientY: 0 });
    runFrames();
    expect(shape()!.style.transform).toBe('translate3d(143px, -7px, 0px)');
  });

  test('shrinks while the pointer is pressed', () => {
    const { shape } = setup();

    fireEvent.pointerDown(window);
    flush();

    expect(shape()).toHaveClass('scale-90');
  });
});
