import type { DownloadDefinition } from './download.types';

export function defineDownload(download: DownloadDefinition): DownloadDefinition {
  return download;
}

export const DOWNLOADS = {
  cv: defineDownload({
    path: { fr: 'files/cv-fr.pdf', en: 'files/cv-en.pdf' },
    filename: 'CV-Marc-Antoine-Mercier.pdf',
  }),
} as const;
