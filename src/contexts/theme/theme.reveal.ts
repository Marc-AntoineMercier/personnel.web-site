export type ThemeOrigin = { readonly x: number; readonly y: number };

export const THEME_REVEAL_X = '--vt-x';

export const THEME_REVEAL_Y = '--vt-y';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function canReveal(): boolean {
  if (typeof document.startViewTransition !== 'function') return false;
  if (typeof window.matchMedia !== 'function') return true;
  return !window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function revealTransition(
  update: () => void,
  origin?: ThemeOrigin,
): void {
  if (!canReveal()) {
    update();
    return;
  }

  const root = document.documentElement;

  if (origin) {
    root.style.setProperty(THEME_REVEAL_X, `${origin.x}px`);
    root.style.setProperty(THEME_REVEAL_Y, `${origin.y}px`);
  } else {
    root.style.removeProperty(THEME_REVEAL_X);
    root.style.removeProperty(THEME_REVEAL_Y);
  }

  document.startViewTransition(update);
}
