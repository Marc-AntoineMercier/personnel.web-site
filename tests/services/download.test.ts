import { afterEach, describe, expect, test, vi } from 'vitest';

import {
  DOWNLOADS,
  downloadFilename,
  downloadUrl,
  resolvePath,
  triggerDownload,
} from '@/services';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('resolvePath', () => {
  test('returns a single path as is', () => {
    expect(resolvePath('files/a.pdf', 'fr')).toBe('files/a.pdf');
  });

  test('picks the path of the locale', () => {
    const path = { fr: 'files/fr.pdf', en: 'files/en.pdf' };

    expect(resolvePath(path, 'en')).toBe('files/en.pdf');
  });

  test('falls back to the first path for an unknown or missing locale', () => {
    const path = { fr: 'files/fr.pdf', en: 'files/en.pdf' };

    expect(resolvePath(path, 'de')).toBe('files/fr.pdf');
    expect(resolvePath(path)).toBe('files/fr.pdf');
  });

  test('is empty when there is no path at all', () => {
    expect(resolvePath({})).toBe('');
  });
});

describe('downloads', () => {
  test('urls start from the base of the site', () => {
    expect(downloadUrl('cv', 'en')).toBe('/files/cv-en.pdf');
    expect(downloadUrl('cv', 'fr')).toBe('/files/cv-fr.pdf');
  });

  test('exposes the filename given to the visitor', () => {
    expect(downloadFilename('cv')).toBe(DOWNLOADS.cv.filename);
  });

  test('every download keeps the extension of its file', () => {
    for (const download of Object.values(DOWNLOADS)) {
      const paths =
        typeof download.path === 'string'
          ? [download.path]
          : Object.values(download.path);
      const extension = download.filename.split('.').pop();

      for (const path of paths) expect(path.endsWith(`.${extension}`)).toBe(true);
    }
  });

  test('triggerDownload clicks a temporary link and removes it', () => {
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        expect(this.getAttribute('href')).toBe('/files/cv-en.pdf');
        expect(this.download).toBe(DOWNLOADS.cv.filename);
        expect(document.body.contains(this)).toBe(true);
      });

    triggerDownload('cv', 'en');

    expect(click).toHaveBeenCalledOnce();
    expect(document.querySelector('a[download]')).toBeNull();
  });
});
