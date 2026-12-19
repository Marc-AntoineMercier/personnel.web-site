import { DOWNLOADS } from './downloads';
import type { DownloadName, DownloadPath } from './download.types';

export function resolvePath(path: DownloadPath, locale?: string): string {
  if (typeof path === 'string') return path;

  const fallback = Object.values(path)[0];
  const found = locale === undefined ? undefined : path[locale];

  return found ?? fallback ?? '';
}

export function downloadUrl(name: DownloadName, locale?: string): string {
  const base = import.meta.env.BASE_URL;

  return `${base}${resolvePath(DOWNLOADS[name].path, locale)}`;
}

export function downloadFilename(name: DownloadName): string {
  return DOWNLOADS[name].filename;
}

export function triggerDownload(name: DownloadName, locale?: string) {
  const link = document.createElement('a');

  link.href = downloadUrl(name, locale);
  link.download = downloadFilename(name);
  document.body.append(link);
  link.click();
  link.remove();
}
