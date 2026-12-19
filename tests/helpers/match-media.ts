import { vi } from 'vitest';

const FINE = '(pointer: fine)';
const REDUCED = '(prefers-reduced-motion: reduce)';
const DARK = '(prefers-color-scheme: dark)';

class FakeMediaQueryList extends EventTarget {
  constructor(
    readonly media: string,
    private readonly read: () => boolean,
  ) {
    super();
  }

  get matches() {
    return this.read();
  }
}

export function mockMatchMedia(initial: { fine?: boolean; reduced?: boolean; dark?: boolean } = {}) {
  const state: Record<string, boolean> = {
    [FINE]: initial.fine ?? true,
    [REDUCED]: initial.reduced ?? false,
    [DARK]: initial.dark ?? false,
  };
  const lists = new Map<string, FakeMediaQueryList>();

  const matchMedia = vi.fn((query: string) => {
    if (!lists.has(query)) {
      lists.set(query, new FakeMediaQueryList(query, () => state[query] ?? false));
    }
    return lists.get(query)!;
  });

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: matchMedia,
  });

  return {
    setFinePointer(value: boolean) {
      state[FINE] = value;
      lists.get(FINE)?.dispatchEvent(new Event('change'));
    },
    setDarkScheme(value: boolean) {
      state[DARK] = value;
      lists.get(DARK)?.dispatchEvent(new Event('change'));
    },
    setReducedMotion(value: boolean) {
      state[REDUCED] = value;
      lists.get(REDUCED)?.dispatchEvent(new Event('change'));
    },
  };
}

export function restoreMatchMedia() {
  Reflect.deleteProperty(window, 'matchMedia');
}
