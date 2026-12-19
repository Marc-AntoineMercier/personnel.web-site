import type { PostFrontmatter } from './blog.types';

function fail(file: string, message: string): never {
  throw new Error(`Invalid front matter in ${file}: ${message}`);
}

export function parseFrontmatter(file: string, raw: unknown): PostFrontmatter {
  if (raw === null || typeof raw !== 'object') fail(file, 'missing');

  const data = raw as Record<string, unknown>;
  const { title, date, description, tags, draft } = data;

  if (typeof title !== 'string' || title === '') fail(file, '"title" is required');
  if (typeof date !== 'string' || Number.isNaN(Date.parse(date))) {
    fail(file, '"date" must be a valid date such as 2026-12-18');
  }
  if (typeof description !== 'string') fail(file, '"description" is required');
  if (tags !== undefined && !(Array.isArray(tags) && tags.every((tag) => typeof tag === 'string'))) {
    fail(file, '"tags" must be a list of strings');
  }
  if (draft !== undefined && typeof draft !== 'boolean') {
    fail(file, '"draft" must be true or false');
  }

  return {
    title,
    date,
    description,
    tags: (tags as string[] | undefined) ?? [],
    draft: draft ?? false,
  };
}
