import type { CursorOptions } from '../cursor.types';

export type Point = { readonly x: number; readonly y: number };

export type Rect = {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
};

export type CursorBox = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly radius: number;
};

export type CursorInput<O extends object = CursorOptions> = {
  readonly pointer: Point;
  readonly element: Element | undefined;
  readonly rect: Rect | undefined;
  readonly options: Readonly<O>;
};

export interface CursorBehavior<O extends object = CursorOptions> {
  readonly class?: string;
  box(input: CursorInput<O>): CursorBox;
}

export function defineCursorBehavior<O extends object = Record<never, never>>(
  behavior: CursorBehavior<O>,
): CursorBehavior<O> {
  return behavior;
}
