import { projectKey, type ProjectTextField } from '@/services/texts';

export type ProjectTextRegistry = {
  readonly locales: readonly string[];
  readonly read: (locale: string, key: string) => unknown;
};

const REQUIRED: readonly ProjectTextField[] = ['title', 'summary'];
const OPTIONAL: readonly ProjectTextField[] = ['role', 'details'];

function isFilled(field: ProjectTextField, value: unknown): boolean {
  if (field !== 'details') return typeof value === 'string' && value.trim() !== '';

  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === 'string' && item.trim() !== '')
  );
}

function fail(file: string, field: string, locales: readonly string[]): never {
  throw new Error(
    `Invalid project in ${file}: "${field}" is missing in: ${locales.join(', ')}`,
  );
}

export function checkProjectTexts(
  file: string,
  slug: string,
  registry: ProjectTextRegistry,
): void {
  const missingIn = (field: ProjectTextField) =>
    registry.locales.filter(
      (locale) => !isFilled(field, registry.read(locale, projectKey(slug, field))),
    );

  for (const field of REQUIRED) {
    const missing = missingIn(field);

    if (missing.length > 0) fail(file, field, missing);
  }

  for (const field of OPTIONAL) {
    const missing = missingIn(field);

    if (missing.length > 0 && missing.length < registry.locales.length) {
      fail(file, field, missing);
    }
  }
}
