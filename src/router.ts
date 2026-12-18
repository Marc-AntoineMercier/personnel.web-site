import { pageRoutes } from 'virtual:file-routes';
import { createRouter, intentPreload } from '@solidjs/router';
import { fileRoutes } from '@solidjs/router/fs';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const Router = createRouter({
  routes: fileRoutes(pageRoutes),
  base,
  preloadLinks: intentPreload(),
});

export const { paths } = Router;
