import { REFERENCE_LOCALE } from '@/contexts/i18n/i18n.locales';
import { readSources } from './blog.content';
import { selectPosts } from './blog.select';
import type { Post } from './blog.types';

const SOURCES = readSources();

function visible(locale: string): readonly Post[] {
  return selectPosts(SOURCES, locale, {
    includeDrafts: import.meta.env.DEV,
    fallbackLocale: REFERENCE_LOCALE,
  });
}

export function getPosts(locale: string): readonly Post[] {
  return visible(locale);
}

export function getPost(slug: string, locale: string): Post | undefined {
  return visible(locale).find((post) => post.slug === slug);
}

export function formatPostDate(date: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(
    new Date(date),
  );
}
