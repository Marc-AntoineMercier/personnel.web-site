import { localize, type Localized } from '@/services/localized';

import type {
  Project,
  ProjectCategoryCount,
  ProjectSelection,
  ProjectSource,
} from './project.types';

export function visibleProjectSources(
  sources: readonly ProjectSource[],
  includeDrafts: boolean,
): readonly ProjectSource[] {
  return includeDrafts ? sources : sources.filter((source) => !source.draft);
}

function toProject(source: ProjectSource, locale: string): Project {
  return {
    slug: source.slug,
    title: localize(source.title, locale),
    summary: localize(source.summary, locale),
    category: source.category,
    skills: source.skills,
    links: source.links.map((link) => ({
      label: localize(link.label, locale),
      href: link.href,
    })),
    period: source.period,
    ongoing: source.period.to === undefined,
    ...(source.role && { role: localize(source.role, locale) }),
    featured: source.featured ?? false,
    draft: source.draft ?? false,
    ...(source.Details && { Details: localize(source.Details, locale) }),
  };
}

function byRelevance(a: Project, b: Project) {
  return (
    Number(b.featured) - Number(a.featured) ||
    b.period.from.localeCompare(a.period.from) ||
    a.slug.localeCompare(b.slug)
  );
}

export function selectProjects(
  sources: readonly ProjectSource[],
  locale: string,
  { includeDrafts = false, category, skill, featured }: ProjectSelection = {},
): readonly Project[] {
  return visibleProjectSources(sources, includeDrafts)
    .map((source) => toProject(source, locale))
    .filter(
      (project) =>
        (category === undefined || project.category === category) &&
        (skill === undefined || project.skills.includes(skill)) &&
        (featured === undefined || project.featured === featured),
    )
    .sort(byRelevance);
}

export function selectProjectCategories(
  sources: readonly ProjectSource[],
  categories: Readonly<Record<string, Localized<string>>>,
  locale: string,
  includeDrafts = false,
): readonly ProjectCategoryCount[] {
  const visible = visibleProjectSources(sources, includeDrafts);

  return Object.entries(categories)
    .map(([id, label]) => ({
      id,
      label: localize(label, locale),
      count: visible.filter((source) => source.category === id).length,
    }))
    .filter((category) => category.count > 0);
}
