import { describe, expect, test } from 'vitest';

import {
  formatPostDate,
  getPost,
  getPosts,
  parseFrontmatter,
  readSources,
  selectPosts,
  type PostSource,
} from '@/services';

function source(overrides: Partial<PostSource> & Pick<PostSource, 'slug' | 'locale'>): PostSource {
  return {
    title: overrides.slug,
    date: '2026-01-01',
    description: '',
    tags: [],
    draft: false,
    load: () => Promise.resolve(() => null),
    ...overrides,
  };
}

describe('parseFrontmatter', () => {
  const valid = { title: 'T', date: '2026-12-18', description: 'D' };

  test('fills in tags and draft', () => {
    expect(parseFrontmatter('a.fr.mdx', valid)).toEqual({
      ...valid,
      tags: [],
      draft: false,
    });
  });

  test('keeps tags and draft', () => {
    expect(
      parseFrontmatter('a.fr.mdx', { ...valid, tags: ['x'], draft: true }),
    ).toMatchObject({ tags: ['x'], draft: true });
  });

  test.each([
    [undefined, /missing/],
    [{ ...valid, title: '' }, /"title"/],
    [{ ...valid, date: 'tomorrow' }, /"date"/],
    [{ ...valid, date: new Date() }, /"date"/],
    [{ ...valid, description: undefined }, /"description"/],
    [{ ...valid, tags: 'x' }, /"tags"/],
    [{ ...valid, tags: [1] }, /"tags"/],
    [{ ...valid, draft: 'yes' }, /"draft"/],
  ])('rejects %j', (raw, message) => {
    expect(() => parseFrontmatter('a.fr.mdx', raw)).toThrow(message);
  });

  test('names the faulty file', () => {
    expect(() => parseFrontmatter('post.en.mdx', {})).toThrow(/post\.en\.mdx/);
  });
});

describe('selectPosts', () => {
  const sources = [
    source({ slug: 'old', locale: 'fr', date: '2025-01-01' }),
    source({ slug: 'new', locale: 'fr', date: '2026-06-01' }),
    source({ slug: 'new', locale: 'en', date: '2026-06-01', title: 'new-en' }),
    source({ slug: 'only-en', locale: 'en', date: '2026-03-01' }),
    source({ slug: 'wip', locale: 'fr', date: '2026-09-01', draft: true }),
  ];

  test('keeps the version in the wanted language, newest first', () => {
    const posts = selectPosts(sources, 'en');

    expect(posts.map((post) => [post.slug, post.locale])).toEqual([
      ['new', 'en'],
      ['only-en', 'en'],
      ['old', 'fr'],
    ]);
    expect(posts[0]?.title).toBe('new-en');
  });

  test('marks the posts that are not translated', () => {
    const posts = selectPosts(sources, 'en', { fallbackLocale: 'fr' });

    expect(posts.map((post) => [post.slug, post.translated])).toEqual([
      ['new', true],
      ['only-en', true],
      ['old', false],
    ]);
  });

  test('prefers the fallback language over any other', () => {
    const all = [
      source({ slug: 'a', locale: 'en' }),
      source({ slug: 'a', locale: 'fr' }),
    ];

    expect(selectPosts(all, 'de', { fallbackLocale: 'fr' })[0]?.locale).toBe('fr');
    expect(selectPosts(all, 'de')[0]?.locale).toBe('en');
  });

  test('hides drafts unless asked', () => {
    expect(selectPosts(sources, 'fr').map((post) => post.slug)).not.toContain('wip');
    expect(
      selectPosts(sources, 'fr', { includeDrafts: true }).map((post) => post.slug),
    ).toContain('wip');
  });

  test('sorts posts of the same day by slug', () => {
    const same = [
      source({ slug: 'b', locale: 'fr' }),
      source({ slug: 'a', locale: 'fr' }),
    ];

    expect(selectPosts(same, 'fr').map((post) => post.slug)).toEqual(['a', 'b']);
  });

  test('is empty without sources', () => {
    expect(selectPosts([], 'fr')).toEqual([]);
  });
});

describe('readSources', () => {
  const meta = { title: 'T', date: '2026-12-18', description: 'D' };
  const load = () => Promise.resolve({ default: () => null });

  test('reads the slug and the locale from the file name', () => {
    const [post] = readSources(
      { '/src/content/blog/my-post.fr.mdx': meta },
      { '/src/content/blog/my-post.fr.mdx': load },
    );

    expect(post).toMatchObject({ slug: 'my-post', locale: 'fr', title: 'T' });
  });

  test('loads the component of the post', async () => {
    const component = () => null;
    const [post] = readSources(
      { '/x/a.en.mdx': meta },
      { '/x/a.en.mdx': () => Promise.resolve({ default: component }) },
    );

    await expect(post?.load()).resolves.toBe(component);
  });

  test('rejects a file without a language in its name', () => {
    expect(() =>
      readSources({ '/x/a.mdx': meta }, { '/x/a.mdx': load }),
    ).toThrow(/<slug>\.<locale>\.mdx/);
  });

  test('rejects a file that cannot be loaded', () => {
    expect(() => readSources({ '/x/a.fr.mdx': meta }, {})).toThrow(/no loader/);
  });
});

describe('the posts of the site', () => {
  test('the sample post exists in both languages', () => {
    expect(getPosts('fr')[0]).toMatchObject({ slug: 'hello-world', locale: 'fr', translated: true });
    expect(getPosts('en')[0]).toMatchObject({ slug: 'hello-world', locale: 'en', translated: true });
  });

  test('a post can be found by slug and an unknown one cannot', () => {
    expect(getPost('hello-world', 'en')?.title).toBe('Hello world');
    expect(getPost('nope', 'en')).toBeUndefined();
  });

  test('an unsupported language falls back to the reference one', () => {
    expect(getPost('hello-world', 'de')).toMatchObject({ locale: 'fr', translated: false });
  });

  test('formats dates in the given language without shifting the day', () => {
    expect(formatPostDate('2026-12-18', 'fr')).toBe('18 décembre 2026');
    expect(formatPostDate('2026-12-18', 'en')).toBe('December 18, 2026');
  });
});
