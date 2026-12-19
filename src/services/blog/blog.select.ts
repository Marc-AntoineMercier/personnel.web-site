import type { Post, PostSelection, PostSource } from './blog.types';

function byDateDesc(a: Post, b: Post) {
  return Date.parse(b.date) - Date.parse(a.date) || a.slug.localeCompare(b.slug);
}

export function selectPosts(
  sources: readonly PostSource[],
  locale: string,
  { includeDrafts = false, fallbackLocale }: PostSelection = {},
): readonly Post[] {
  const bySlug = new Map<string, PostSource[]>();

  for (const source of sources) {
    if (source.draft && !includeDrafts) continue;
    bySlug.set(source.slug, [...(bySlug.get(source.slug) ?? []), source]);
  }

  const posts: Post[] = [];

  for (const versions of bySlug.values()) {
    const wanted = versions.find((version) => version.locale === locale);
    const fallback =
      versions.find((version) => version.locale === fallbackLocale) ??
      versions[0];
    const chosen = wanted ?? fallback;

    if (chosen) posts.push({ ...chosen, translated: chosen === wanted });
  }

  return posts.sort(byDateDesc);
}
