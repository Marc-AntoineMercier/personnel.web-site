import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { Plugin } from 'vite';

export type SitemapEntry = {
  readonly path: string;
  readonly lastmod?: string;
};

export type SitemapSources = {
  readonly routesDir: string;
  readonly postsDir: string;
  readonly projectsDir: string;
};

export type SitemapOptions = SitemapSources & {
  readonly site: string | undefined;
};

export const EXCLUDED_ROUTES: readonly string[] = ['styleguide'];

const PROJECT_FILE = /^(.+)\.project\.tsx$/;
const DRAFT_PROJECT = /\bdraft:\s*true\b/;
const POST_FILE = /^(.+)\.([a-z]{2,3}(?:-[a-z0-9]+)*)\.mdx$/i;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/;

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

function readField(frontmatter: string, name: string): string | undefined {
  const line = frontmatter
    .split(/\r?\n/)
    .find((item) => item.startsWith(`${name}:`));

  return line?.slice(name.length + 1).trim().replace(/^["']|["']$/g, '');
}

function toDay(value: string): string | undefined {
  const time = Date.parse(value);
  return Number.isNaN(time) ? undefined : new Date(time).toISOString().slice(0, 10);
}

function latest(days: readonly string[]): string | undefined {
  return days.length === 0 ? undefined : [...days].sort().at(-1);
}

export function collectRoutes(routesDir: string): string[] {
  return walk(routesDir)
    .map((file) => relative(routesDir, file).split(sep).join('/'))
    .filter((file) => file.endsWith('.tsx') && !file.includes('['))
    .map((file) => file.replace(/\.tsx$/, '').replace(/(^|\/)index$/, ''))
    .filter((path) => !EXCLUDED_ROUTES.includes(path))
    .sort();
}

export function collectPosts(postsDir: string): Map<string, string | undefined> {
  const posts = new Map<string, string[]>();

  for (const name of readdirSync(postsDir)) {
    const match = POST_FILE.exec(name);
    if (!match) continue;

    const frontmatter = FRONTMATTER.exec(readFileSync(join(postsDir, name), 'utf8'))?.[1] ?? '';
    if (readField(frontmatter, 'draft') === 'true') continue;

    const days = posts.get(match[1]!) ?? [];
    const day = toDay(readField(frontmatter, 'date') ?? '');
    if (day) days.push(day);
    posts.set(match[1]!, days);
  }

  return new Map([...posts].map(([slug, days]) => [slug, latest(days)]));
}

export function collectProjects(projectsDir: string): string[] {
  return readdirSync(projectsDir)
    .flatMap((name) => {
      const slug = PROJECT_FILE.exec(name)?.[1];
      if (slug === undefined) return [];

      return DRAFT_PROJECT.test(readFileSync(join(projectsDir, name), 'utf8'))
        ? []
        : [slug];
    })
    .sort();
}

export function collectEntries(sources: SitemapSources): SitemapEntry[] {
  const posts = collectPosts(sources.postsDir);
  const lastPost = latest([...posts.values()].filter((day): day is string => day !== undefined));

  const routes = collectRoutes(sources.routesDir).map((path) => ({
    path,
    ...(path === 'blog' && lastPost ? { lastmod: lastPost } : {}),
  }));

  const articles = [...posts]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([slug, lastmod]) => ({
      path: `blog/${slug}`,
      ...(lastmod ? { lastmod } : {}),
    }));

  const projects = collectProjects(sources.projectsDir).map((slug) => ({
    path: `projects/${slug}`,
  }));

  return [...routes, ...articles, ...projects];
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function renderSitemap(
  origin: string,
  base: string,
  entries: readonly SitemapEntry[],
): string {
  const root = `${origin.replace(/\/+$/, '')}${base.endsWith('/') ? base : `${base}/`}`;

  const urls = entries.map((entry) => {
    const lastmod = entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : '';
    return `  <url><loc>${escapeXml(root + entry.path)}</loc>${lastmod}</url>`;
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

export function sitemap(options: SitemapOptions): Plugin {
  let base = '/';

  return {
    name: 'sitemap',
    apply: 'build',
    configResolved(config) {
      base = config.base;
    },
    generateBundle() {
      if (this.environment.name !== 'client') return;

      if (!options.site) {
        this.warn('SITE_URL is not set: sitemap.xml was not generated.');
        return;
      }

      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: renderSitemap(options.site, base, collectEntries(options)),
      });
    },
  };
}
