export const CONTENT_LOCALES = ['fr', 'en'] as const;

export type ContentLocale = (typeof CONTENT_LOCALES)[number];

export type Localized<T> = Readonly<Record<ContentLocale, T>>;
