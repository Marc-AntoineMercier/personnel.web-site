import {
  defineCursorBehavior,
  type CursorBox,
  type CursorInput,
} from './cursor-behavior';

export function followPointer({
  pointer,
}: Pick<CursorInput<object>, 'pointer'>): CursorBox {
  return { x: pointer.x, y: pointer.y, width: 14, height: 14, radius: 7 };
}

export const defaultBehavior = defineCursorBehavior({
  class: 'bg-(--cursor-color)',
  box: followPointer,
});
