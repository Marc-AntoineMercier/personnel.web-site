import type { DEFAULT_CURSOR_BEHAVIORS } from './behaviors';
import type { CursorBehavior } from './behaviors/cursor-behavior';

export const CURSOR_ATTRIBUTE = 'data-cursor';
export const CURSOR_OPTIONS_ATTRIBUTE = 'data-cursor-options';

export type CursorOptionValue = string | number | boolean;

export type CursorOptions = Readonly<Record<string, CursorOptionValue>>;

type Registry = typeof DEFAULT_CURSOR_BEHAVIORS;

export type CursorBehaviorName = keyof Registry;

export type CursorBehaviorOptions = {
  [K in CursorBehaviorName]: Registry[K] extends CursorBehavior<infer O>
    ? O
    : never;
};

export type CursorSpec = {
  [K in CursorBehaviorName]: { readonly behavior: K } & Readonly<
    CursorBehaviorOptions[K]
  >;
}[CursorBehaviorName];

export type CursorConfig = {
  enabled?: boolean;
  smoothing?: number;
  behaviors?: {
    readonly [K in CursorBehaviorName]?: CursorBehavior<CursorBehaviorOptions[K]>;
  };
};

export type ResolvedCursorConfig = Readonly<{
  enabled: boolean;
  smoothing: number;
  behaviors: Readonly<Record<string, CursorBehavior>>;
}>;

export type CursorContextValue = {
  readonly config: ResolvedCursorConfig;
  readonly active: boolean;
  readonly visible: boolean;
  readonly pressed: boolean;
  readonly behavior: string;
  readonly options: CursorOptions;
  readonly target: Element | null;
  readonly definition: CursorBehavior;
};
