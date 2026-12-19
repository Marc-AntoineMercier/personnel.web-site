import type { DOWNLOADS } from './downloads';

export type DownloadName = keyof typeof DOWNLOADS;

export type DownloadPath = string | Readonly<Record<string, string>>;

export type DownloadDefinition = {
  readonly path: DownloadPath;
  readonly filename: string;
};
