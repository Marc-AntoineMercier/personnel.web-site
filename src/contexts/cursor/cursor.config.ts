import { DEFAULT_CURSOR_BEHAVIORS } from './behaviors';
import type { CursorBehaviorName, ResolvedCursorConfig } from './cursor.types';

export const DEFAULT_CURSOR_BEHAVIOR: CursorBehaviorName = 'default';

export const DEFAULT_CURSOR_CONFIG: ResolvedCursorConfig = {
  enabled: true,
  smoothing: 0.2,
  behaviors: DEFAULT_CURSOR_BEHAVIORS,
};
