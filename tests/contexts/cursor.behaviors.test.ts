import { describe, expect, test } from 'vitest';

import {
  DEFAULT_CURSOR_BEHAVIORS,
  type CursorInput,
  type Rect,
} from '@/contexts';

const rect: Rect = { left: 100, top: 50, width: 200, height: 40 };

function input(overrides: Partial<CursorInput> = {}): CursorInput {
  return {
    pointer: { x: 10, y: 20 },
    element: undefined,
    rect: undefined,
    options: {},
    ...overrides,
  };
}

describe('default behavior', () => {
  test('is a small dot on the pointer', () => {
    expect(DEFAULT_CURSOR_BEHAVIORS.default.box(input())).toEqual({
      x: 10,
      y: 20,
      width: 14,
      height: 14,
      radius: 7,
    });
  });
});

describe('frame behavior', () => {
  const { frame } = DEFAULT_CURSOR_BEHAVIORS;

  test('wraps the element with a default padding', () => {
    expect(frame.box(input({ rect }))).toEqual({
      x: 200,
      y: 70,
      width: 216,
      height: 56,
      radius: 8,
    });
  });

  test('takes padding and radius from the options', () => {
    expect(frame.box(input({ rect, options: { padding: 0, radius: 4 } }))).toEqual({
      x: 200,
      y: 70,
      width: 200,
      height: 40,
      radius: 4,
    });
  });

  test('ignores an option of the wrong type', () => {
    expect(frame.box(input({ rect, options: { padding: 'big' } })).width).toBe(216);
  });

  test('follows the pointer when there is no element', () => {
    expect(frame.box(input())).toEqual(DEFAULT_CURSOR_BEHAVIORS.default.box(input()));
  });
});

describe('text behavior', () => {
  const { text } = DEFAULT_CURSOR_BEHAVIORS;

  test('is a thin vertical bar on the pointer', () => {
    expect(text.box(input())).toEqual({
      x: 10,
      y: 20,
      width: 3,
      height: 24,
      radius: 1.5,
    });
  });

  test('takes its height from the font size of the element', () => {
    const element = document.createElement('p');
    element.style.fontSize = '20px';
    document.body.append(element);

    expect(text.box(input({ element })).height).toBe(28);

    element.remove();
  });

  test('takes width and height from the options', () => {
    expect(text.box(input({ options: { width: 2, height: 40 } }))).toEqual({
      x: 10,
      y: 20,
      width: 2,
      height: 40,
      radius: 1,
    });
  });

  test('ignores an option of the wrong type', () => {
    expect(text.box(input({ options: { height: 'tall' } })).height).toBe(24);
  });
});

describe('underline behavior', () => {
  const { underline } = DEFAULT_CURSOR_BEHAVIORS;

  test('becomes a thin bar under the element', () => {
    expect(underline.box(input({ rect }))).toEqual({
      x: 200,
      y: 50 + 40 + 4 + 1.5,
      width: 200,
      height: 3,
      radius: 1.5,
    });
  });

  test('takes thickness and offset from the options', () => {
    expect(
      underline.box(input({ rect, options: { thickness: 6, offset: 0 } })),
    ).toEqual({ x: 200, y: 93, width: 200, height: 6, radius: 3 });
  });

  test('follows the pointer when there is no element', () => {
    expect(underline.box(input()).width).toBe(14);
  });
});
