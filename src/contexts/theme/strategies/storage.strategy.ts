import { makeEventListener } from '@solid-primitives/event-listener';
import { isClient } from '@solid-primitives/utils';
import type { ThemeStrategy } from './theme-strategy';

export function themeStorageStrategy(key: string): ThemeStrategy {
  const storage = (): Storage | undefined => {
    if (!isClient) return undefined;
    try {
      return window.localStorage;
    } catch {
      return undefined;
    }
  };

  return {
    detect() {
      try {
        return storage()?.getItem(key) ?? undefined;
      } catch {
        return undefined;
      }
    },

    save(theme) {
      try {
        storage()?.setItem(key, theme);
      } catch {}
    },

    watch(onChange) {
      if (!isClient) return () => {};

      return makeEventListener(window, 'storage', (event: StorageEvent) => {
        if (event.key === key && event.newValue !== null) {
          onChange(event.newValue);
        }
      });
    },
  };
}
