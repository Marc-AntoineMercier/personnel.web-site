import { defaultBehavior } from './default.behavior';
import { frameBehavior } from './frame.behavior';
import { textBehavior } from './text.behavior';
import { underlineBehavior } from './underline.behavior';

export * from './cursor-behavior';
export * from './default.behavior';
export * from './frame.behavior';
export * from './text.behavior';
export * from './underline.behavior';

export const DEFAULT_CURSOR_BEHAVIORS = {
  default: defaultBehavior,
  frame: frameBehavior,
  text: textBehavior,
  underline: underlineBehavior,
} as const;
