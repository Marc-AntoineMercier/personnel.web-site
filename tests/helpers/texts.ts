import type { Texts } from '@/contexts/i18n/i18n.translate';

type Entries = Readonly<Record<string, string | readonly string[]>>;

export function fakeTexts(entries: Entries = {}): Texts {
  const find = (key: string) => {
    const value = entries[key];

    return typeof value === 'string' ? value : undefined;
  };

  return {
    find,
    text: (key) => find(key) ?? key,
    list: (key) => {
      const value = entries[key];

      return value === undefined || typeof value === 'string' ? [] : value;
    },
  };
}
