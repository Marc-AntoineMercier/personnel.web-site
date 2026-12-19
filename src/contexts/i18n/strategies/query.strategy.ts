import { isClient } from '@solid-primitives/utils';
import type { LocaleStrategy } from './locale-strategy';

export function queryStrategy(param: string): LocaleStrategy {
  return {
    detect() {
      if (!isClient) return undefined;

      return new URLSearchParams(window.location.search).get(param) ?? undefined;
    },
  };
}
