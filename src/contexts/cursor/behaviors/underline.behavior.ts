import { numberOption } from './behavior.utils';
import { defineCursorBehavior } from './cursor-behavior';
import { followPointer } from './default.behavior';

export type UnderlineOptions = {
  thickness?: number;
  offset?: number;
};

export const underlineBehavior = defineCursorBehavior<UnderlineOptions>({
  class: 'bg-(--cursor-color)',
  box(input) {
    const { rect, options } = input;
    if (!rect) return followPointer(input);

    const thickness = numberOption(options.thickness, 3);
    const offset = numberOption(options.offset, 4);

    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height + offset + thickness / 2,
      width: rect.width,
      height: thickness,
      radius: thickness / 2,
    };
  },
});
