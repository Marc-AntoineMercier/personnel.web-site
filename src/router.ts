import { pageRoutes } from 'virtual:file-routes';
import { createRouter, intentPreload } from '@solidjs/router';
import { fileRoutes } from '@solidjs/router/fs';

// BASE_URL is "/" locally and "/<repo>/" on GitHub Pages (see vite.config.ts).
// The router wants it without the trailing slash.
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const Router = createRouter({
  routes: fileRoutes(pageRoutes),
  base,
  preloadLinks: intentPreload(),
});

export const { paths } = Router;
