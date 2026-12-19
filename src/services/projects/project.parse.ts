import { CONTENT_LOCALES, missingLocales } from '@/services/localized';

import type { ProjectShape } from './project.types';

export type ProjectRegistry = {
  readonly skills: readonly string[];
  readonly categories: readonly string[];
};

const HTTP_URL = /^https?:\/\/\S+$/;
const MONTH = /^\d{4}-(?:0[1-9]|1[0-2])$/;

function fail(file: string, message: string): never {
  throw new Error(`Invalid project in ${file}: ${message}`);
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null;
}

function requireLocalized(file: string, field: string, value: unknown): void {
  const missing = missingLocales(value);

  if (missing.length > 0) fail(file, `"${field}" is missing in: ${missing.join(', ')}`);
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

function checkLink(file: string, link: unknown, index: number): void {
  const field = `links[${index}]`;

  if (!isRecord(link)) fail(file, `"${field}" must have a label and an href`);

  requireLocalized(file, `${field}.label`, link.label);

  if (typeof link.href !== 'string' || !HTTP_URL.test(link.href)) {
    fail(file, `"${field}.href" must be an http(s) URL`);
  }
}

function checkDetails(file: string, details: unknown): void {
  const invalid = CONTENT_LOCALES.filter(
    (locale) => !isRecord(details) || typeof details[locale] !== 'function',
  );

  if (invalid.length > 0) fail(file, `"Details" must be a function in: ${invalid.join(', ')}`);
}

export function parseProject(
  file: string,
  raw: unknown,
  registry: ProjectRegistry,
): ProjectShape {
  if (!isRecord(raw)) fail(file, 'the default export must be a defineProject(...) object');

  const { title, summary, category, skills, links, period, role, featured, draft, Details } = raw;

  requireLocalized(file, 'title', title);
  requireLocalized(file, 'summary', summary);

  if (typeof category !== 'string' || !registry.categories.includes(category)) {
    fail(file, `"category" must be one of: ${registry.categories.join(', ')}`);
  }

  if (!Array.isArray(skills)) fail(file, '"skills" must be a list of skill ids');
  for (const skill of skills) {
    if (typeof skill !== 'string' || !registry.skills.includes(skill)) {
      fail(file, `"skills" contains unknown skill "${String(skill)}"`);
    }
  }

  if (!Array.isArray(links)) fail(file, '"links" must be a list');
  links.forEach((link, index) => checkLink(file, link, index));

  const { from, to } = isRecord(period) ? period : { from: undefined, to: undefined };
  const start = requireMonth(file, 'period.from', from);

  if (to !== undefined && requireMonth(file, 'period.to', to) < start) {
    fail(file, '"period.to" must not be before "period.from"');
  }

  if (role !== undefined) requireLocalized(file, 'role', role);
  requireFlag(file, 'featured', featured);
  requireFlag(file, 'draft', draft);
  if (Details !== undefined) checkDetails(file, Details);

  return raw as ProjectShape;
}
