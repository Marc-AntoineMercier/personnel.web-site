import type { ProjectShape } from './project.types';

export type ProjectRegistry = {
  readonly skills: readonly string[];
  readonly categories: readonly string[];
  readonly linkKinds: readonly string[];
};

const HTTP_URL = /^https?:\/\/\S+$/;
const MONTH = /^\d{4}-(?:0[1-9]|1[0-2])$/;

function fail(file: string, message: string): never {
  throw new Error(`Invalid project in ${file}: ${message}`);
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null;
}

function describe(skill: unknown): string {
  return isRecord(skill) && typeof skill.id === 'string' ? `"${skill.id}"` : String(skill);
}

function requireMonth(file: string, field: string, value: unknown): string {
  if (typeof value !== 'string' || !MONTH.test(value)) {
    fail(file, `"${field}" must be a month such as 2026-09`);
  }

  return value;
}

function requireFlag(file: string, field: string, value: unknown): void {
  if (value !== undefined && typeof value !== 'boolean') {
    fail(file, `"${field}" must be true or false`);
  }
}

function checkLink(
  file: string,
  link: unknown,
  index: number,
  registry: ProjectRegistry,
): void {
  const field = `links[${index}]`;

  if (!isRecord(link)) fail(file, `"${field}" must have a kind and an href`);

  if (typeof link.kind !== 'string' || !registry.linkKinds.includes(link.kind)) {
    fail(file, `"${field}.kind" must be one of: ${registry.linkKinds.join(', ')}`);
  }

  if (typeof link.href !== 'string' || !HTTP_URL.test(link.href)) {
    fail(file, `"${field}.href" must be an http(s) URL`);
  }
}

export function parseProject(
  file: string,
  raw: unknown,
  registry: ProjectRegistry,
): ProjectShape {
  if (!isRecord(raw)) fail(file, 'the default export must be a defineProject(...) object');

  const { category, skills, links, period, featured, draft } = raw;

  if (
    !isRecord(category) ||
    typeof category.id !== 'string' ||
    !registry.categories.includes(category.id)
  ) {
    fail(file, `"category" must be one of: ${registry.categories.join(', ')}`);
  }

  if (!Array.isArray(skills)) fail(file, '"skills" must be a list of skills');
  for (const skill of skills) {
    if (!isRecord(skill) || typeof skill.id !== 'string' || !registry.skills.includes(skill.id)) {
      fail(file, `"skills" contains an unknown skill: ${describe(skill)}`);
    }
  }

  if (!Array.isArray(links)) fail(file, '"links" must be a list');
  links.forEach((link, index) => checkLink(file, link, index, registry));

  const { from, to } = isRecord(period) ? period : { from: undefined, to: undefined };
  const start = requireMonth(file, 'period.from', from);

  if (to !== undefined && requireMonth(file, 'period.to', to) < start) {
    fail(file, '"period.to" must not be before "period.from"');
  }

  requireFlag(file, 'featured', featured);
  requireFlag(file, 'draft', draft);

  return raw as ProjectShape;
}
