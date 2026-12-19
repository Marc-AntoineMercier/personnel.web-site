import { fileURLToPath } from 'node:url';
import mdx from '@mdx-js/rollup';
import rehypeShiki from '@shikijs/rehype';
import { fileRoutes } from 'filesystem-routing/vite';
import remarkFrontmatter from 'remark-frontmatter';
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';
import { defineConfig } from 'vitest/config';
import solid from '@solidjs/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { sitemap } from './plugins/sitemap.ts';

export default defineConfig({
  // "/" locally; the CI sets BASE_PATH=/<repo>/ for the GitHub Pages project site.
  base: process.env.BASE_PATH ?? '/',
  // Turnkey client mode: no index.html and no mount file — the plugin generates
  // the entries around src/App.tsx (wrapped in src/Document.tsx) and `vite build`
  // prerenders the shell into a purely static dist/client.
  plugins: [
    tailwindcss(),
    {
      enforce: 'pre',
      ...mdx({
        jsx: true,
        elementAttributeNameCase: 'html',
        stylePropertyNameCase: 'css',
        remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter],
        rehypePlugins: [
          [
            rehypeShiki,
            {
              themes: { light: 'github-light', dark: 'github-dark' },
              defaultColor: false,
            },
          ],
        ],
      }),
    },
    // `extensions` makes @solidjs/vite-plugin also compile the `?pick=` route
    // modules the fileRoutes plugin emits (their ids end in a query string).
    solid({
      start: true,
      extensions: ['.jsx', '.tsx', '.mdx'],
      diagnostics: true,
    }),
    fileRoutes({ types: true }),
    sitemap({
      site: process.env.SITE_URL,
      routesDir: fileURLToPath(new URL('./src/routes', import.meta.url)),
      postsDir: fileURLToPath(new URL('./src/content/blog', import.meta.url)),
      projectsDir: fileURLToPath(new URL('./src/content/projects', import.meta.url)),
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 3000,
  },
  test: {
    environment: 'jsdom',
    globals: false,
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['./tests/setup.ts'],
    isolate: false,
    testTimeout: 15_000,
  },
  build: {
    target: 'esnext',
    assetsInlineLimit: 0,
  },
});
