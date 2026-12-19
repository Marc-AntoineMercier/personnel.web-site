import { parseQuery, type QueryFilter } from '@/services/search';
import type { SkillLevel } from '@/services/skills/skill.types';

import type { Project } from './project.types';

export const SEARCH_KEYS = ['category', 'skill', 'level', 'is', 'year'] as const;

export type SearchKey = (typeof SEARCH_KEYS)[number];

export type SearchContext = {
  readonly skills: Readonly<
    Record<string, { readonly name: string; readonly level: SkillLevel }>
  >;
  readonly categories: Readonly<Record<string, string>>;
};

type Matcher = (
  project: Project,
  value: string,
  context: SearchContext,
  now: Date,
) => boolean;

const YEAR = /^\d{4}$/;
const YEAR_RANGE = /^(\d{4})\.\.(\d{4})$/;

export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function dashed(text: string): string {
  return normalizeText(text).replace(/\s+/g, '-');
}

function haystack(project: Project, context: SearchContext): string {
  return normalizeText(
    [
      project.title,
      project.summary,
      project.role ?? '',
      context.categories[project.category] ?? project.category,
      ...project.skills.map((skill) => context.skills[skill]?.name ?? skill),
    ].join(' '),
  );
}

function projectYears(project: Project, now: Date): readonly [number, number] {
  const from = Number(project.period.from.slice(0, 4));
  const to = project.period.to
    ? Number(project.period.to.slice(0, 4))
    : Math.max(from, now.getUTCFullYear());

  return [from, to];
}

function wantedYears(value: string): readonly [number, number] | undefined {
  if (YEAR.test(value)) return [Number(value), Number(value)];

  const range = YEAR_RANGE.exec(value);

  if (range === null) return undefined;

  const [first, second] = [Number(range[1]), Number(range[2])];

  return [Math.min(first, second), Math.max(first, second)];
}

const MATCHERS: Readonly<Record<string, Matcher>> = {
  category: (project, value, context) => {
    const wanted = normalizeText(value);

    return (
      normalizeText(project.category) === wanted ||
      normalizeText(context.categories[project.category] ?? '') === wanted
    );
  },
  skill: (project, value, context) => {
    const wanted = normalizeText(value);

    return project.skills.some((id) => {
      const name = context.skills[id]?.name ?? id;

      return (
        normalizeText(id) === wanted ||
        normalizeText(name) === wanted ||
        dashed(name) === wanted
      );
    });
  },
  level: (project, value, context) =>
    project.skills.some(
      (id) => context.skills[id]?.level === normalizeText(value),
    ),
  is: (project, value) => {
    const wanted = normalizeText(value);

    return (
      (wanted === 'featured' && project.featured) ||
      (wanted === 'ongoing' && project.ongoing)
    );
  },
  year: (project, value, _context, now) => {
    const wanted = wantedYears(value);

    if (wanted === undefined) return false;

    const [from, to] = projectYears(project, now);

    return from <= wanted[1] && to >= wanted[0];
  },
};

const EVERY_VALUE_KEYS: readonly string[] = ['skill', 'is'];

export function isConjunctive(filter: QueryFilter): boolean {
  return filter.negated || EVERY_VALUE_KEYS.includes(filter.key);
}

function satisfies(
  project: Project,
  filter: QueryFilter,
  context: SearchContext,
  now: Date,
): boolean {
  const matcher = MATCHERS[filter.key];

  if (matcher === undefined) return filter.negated;

  const found = (value: string) => matcher(project, value, context, now);

  if (filter.negated) return !filter.values.some(found);

  return isConjunctive(filter)
    ? filter.values.every(found)
    : filter.values.some(found);
}

export function searchProjects(
  projects: readonly Project[],
  query: string,
  context: SearchContext,
  now: Date = new Date(),
): readonly Project[] {
  const { terms, filters } = parseQuery(query, SEARCH_KEYS);
  const wanted = terms.map(normalizeText);

  return projects.filter((project) => {
    if (!filters.every((filter) => satisfies(project, filter, context, now))) {
      return false;
    }

    if (wanted.length === 0) return true;

    const text = haystack(project, context);

    return wanted.every((term) => text.includes(term));
  });
}
