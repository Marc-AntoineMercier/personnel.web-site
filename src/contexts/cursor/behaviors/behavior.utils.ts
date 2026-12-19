import type { CursorOptionValue } from '../cursor.types';

export function numberOption(
  value: CursorOptionValue | undefined,
  fallback: number,
) {
  return typeof value === 'number' ? value : fallback;
}

export function elementRadius(element: Element | undefined) {
  if (!element) return 0;

  return parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0;
}
