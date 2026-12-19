import { numberOption } from './behavior.utils';
import { defineCursorBehavior } from './cursor-behavior';

export type TextOptions = {
  width?: number;
  height?: number;
};

const DEFAULT_WIDTH = 3;
const DEFAULT_HEIGHT = 24;
const LINE_RATIO = 1.4;

function lineHeight(element: Element | undefined) {
  if (!element) return DEFAULT_HEIGHT;

  const size = parseFloat(getComputedStyle(element).fontSize);

  return size > 0 ? Math.round(size * LINE_RATIO) : DEFAULT_HEIGHT;
}

export const textBehavior = defineCursorBehavior<TextOptions>({
  class: 'bg-(--cursor-color)',
  box({ pointer, element, options }) {
    const width = numberOption(options.width, DEFAULT_WIDTH);

    return {
      x: pointer.x,
      y: pointer.y,
      width,
      height: numberOption(options.height, lineHeight(element)),
      radius: width / 2,
    };
  },
});
