import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import {
  EXCLUDED_ROUTES,
  collectEntries,
  collectPosts,
  collectRoutes,
  renderSitemap,
} from '../../plugins/sitemap';

let root: string;
let routesDir: string;
let postsDir: string;

function write(file: string, content = '') {
  writeFileSync(file, content);
}

function post(name: string, date: string, draft = false) {
  write(
    join(postsDir, name),
    `---\ntitle: T\ndate: ${date}\ndescription: d\n${draft ? 'draft: true\n' : ''}---\n\nBody\n`,
  );
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'sitemap-'));
  routesDir = join(root, 'routes');
  postsDir = join(root, 'posts');
  mkdirSync(join(routesDir, 'blog'), { recursive: true });
  mkdirSync(postsDir);
  write(join(routesDir, 'index.tsx'));
  write(join(routesDir, '[...404].tsx'));
  write(join(routesDir, 'blog', 'index.tsx'));
  write(join(routesDir, 'blog', '[slug].tsx'));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('collectRoutes', () => {
  test('keeps static routes and skips dynamic ones', () => {
    expect(collectRoutes(routesDir)).toEqual(['', 'blog']);
  });

  test('leaves out the routes reserved for development', () => {
    write(join(routesDir, 'styleguide.tsx'));

    expect(EXCLUDED_ROUTES).toContain('styleguide');
    expect(collectRoutes(routesDir)).toEqual(['', 'blog']);
  });
});

describe('collectPosts', () => {
  test('lists each slug once with its latest date', () => {
    post('hello.fr.mdx', '2026-01-02');
    post('hello.en.mdx', '2026-03-04');

    expect(collectPosts(postsDir)).toEqual(new Map([['hello', '2026-03-04']]));
  });

  test('ignores drafts and files that are not posts', () => {
    post('secret.fr.mdx', '2026-01-02', true);
    post('secret.en.mdx', '2026-01-02', true);
    write(join(postsDir, 'notes.txt'));

    expect(collectPosts(postsDir).size).toBe(0);
  });

  test('keeps a post that is only a draft in one language', () => {
    post('half.fr.mdx', '2026-01-02');
    post('half.en.mdx', '2026-05-06', true);

    expect(collectPosts(postsDir)).toEqual(new Map([['half', '2026-01-02']]));
  });
});

describe('collectEntries', () => {
  test('lists routes then posts, the blog dated by its latest post', () => {
    post('a.fr.mdx', '2026-01-02');
    post('b.fr.mdx', '2026-02-03');

    expect(collectEntries({ routesDir, postsDir })).toEqual([
      { path: '' },
      { path: 'blog', lastmod: '2026-02-03' },
      { path: 'blog/a', lastmod: '2026-01-02' },
      { path: 'blog/b', lastmod: '2026-02-03' },
    ]);
  });
});

describe('renderSitemap', () => {
  test('builds absolute urls from the origin and the base path', () => {
    const xml = renderSitemap('https://example.github.io/', '/site/', [
      { path: '' },
      { path: 'blog/a', lastmod: '2026-01-02' },
    ]);

    expect(xml).toContain('<loc>https://example.github.io/site/</loc>');
    expect(xml).toContain(
      '<loc>https://example.github.io/site/blog/a</loc><lastmod>2026-01-02</lastmod>',
    );
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
  });

  test('works at the root of a domain and escapes special characters', () => {
    const xml = renderSitemap('https://example.com', '/', [{ path: 'a&b' }]);

    expect(xml).toContain('<loc>https://example.com/a&amp;b</loc>');
  });
});
