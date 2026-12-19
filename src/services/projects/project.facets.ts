import { SKILL_LEVELS, type SkillLevel } from '@/services/skills/skill.types';

import { searchProjects, type SearchContext } from './project.search';
import type { Project } from './project.types';

export type FacetLabels = {
  readonly levels: Readonly<Record<SkillLevel, string>>;
  readonly statuses: Readonly<Record<'featured' | 'ongoing', string>>;
};

export type FacetOption = {
  readonly id: string;
  readonly label: string;
  readonly count: number;
};

export type SkillFacetOption = FacetOption & { readonly level: SkillLevel };

export type ProjectFacets = {
  readonly categories: readonly FacetOption[];
  readonly skills: readonly SkillFacetOption[];
  readonly levels: readonly FacetOption[];
  readonly statuses: readonly FacetOption[];
  readonly years: readonly FacetOption[];
};

const STATUSES = ['featured', 'ongoing'] as const;

function byCountThenLabel(a: FacetOption, b: FacetOption) {
  return b.count - a.count || a.label.localeCompare(b.label);
}

function coveredYears(projects: readonly Project[], now: Date): number[] {
  const years = new Set<number>();

  for (const item of projects) {
    const from = Number(item.period.from.slice(0, 4));
    const to = item.period.to
      ? Number(item.period.to.slice(0, 4))
      : Math.max(from, now.getUTCFullYear());

    for (let year = from; year <= to; year += 1) years.add(year);
  }

  return [...years].sort((a, b) => b - a);
}

export function projectFacets(
  projects: readonly Project[],
  context: SearchContext,
  labels: FacetLabels,
  now: Date = new Date(),
): ProjectFacets {
  const count = (key: string, id: string) =>
    searchProjects(projects, `${key}:${id}`, context, now).length;

  const option = (key: string, id: string, label: string): FacetOption => ({
    id,
    label,
    count: count(key, id),
  });

  const used = (item: FacetOption) => item.count > 0;

  return {
    categories: Object.entries(context.categories)
      .map(([id, label]) => option('category', id, label))
      .filter(used)
      .sort(byCountThenLabel),
    skills: Object.entries(context.skills)
      .map(([id, skill]) => ({
        ...option('skill', id, skill.name),
        level: skill.level,
      }))
      .filter(used)
      .sort(
        (a, b) =>
          SKILL_LEVELS.indexOf(a.level) - SKILL_LEVELS.indexOf(b.level) ||
          byCountThenLabel(a, b),
      ),
    levels: SKILL_LEVELS.map((level) =>
      option('level', level, labels.levels[level]),
    ).filter(used),
    statuses: STATUSES.map((status) =>
      option('is', status, labels.statuses[status]),
    ).filter(used),
    years: coveredYears(projects, now).map((year) =>
      option('year', String(year), String(year)),
    ),
  };
}
