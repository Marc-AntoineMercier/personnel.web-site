import { createEffect } from 'solid-js';
import {
  CURSOR_ATTRIBUTE,
  CURSOR_OPTIONS_ATTRIBUTE,
  type CursorSpec,
} from '@/contexts/cursor/cursor.types';

export type CursorSource = CursorSpec | (() => CursorSpec);

function resolve(source: CursorSource): CursorSpec {
  return typeof source === 'function' ? source() : source;
}

function apply(element: HTMLElement, spec: CursorSpec) {
  const { behavior, ...options } = spec;

  element.setAttribute(CURSOR_ATTRIBUTE, behavior);

  if (Object.keys(options).length === 0) {
    element.removeAttribute(CURSOR_OPTIONS_ATTRIBUTE);
  } else {
    element.setAttribute(CURSOR_OPTIONS_ATTRIBUTE, JSON.stringify(options));
  }
}

export function cursor(source: CursorSource) {
  let element: HTMLElement | undefined;

  createEffect(
    () => resolve(source),
    (spec) => {
      if (element) apply(element, spec);
    },
  );

  return (next: HTMLElement) => {
    element = next;
    apply(next, resolve(source));
  };
}
