import { elementRadius, numberOption } from './behavior.utils';
import { defineCursorBehavior } from './cursor-behavior';
import { followPointer } from './default.behavior';

export type FrameOptions = {
  padding?: number;
  radius?: number;
};

export const frameBehavior = defineCursorBehavior<FrameOptions>({
  class: 'border-2 border-(--cursor-color) bg-(--cursor-color)/10',
  box(input) {
    const { rect, element, options } = input;
    if (!rect) return followPointer(input);

    const padding = numberOption(options.padding, 8);

    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      width: rect.width + padding * 2,
      height: rect.height + padding * 2,
      radius: numberOption(options.radius, elementRadius(element) + padding),
    };
  },
});
