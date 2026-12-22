import type { Texts } from '@/contexts/i18n/i18n.translate';
import { linkKey, projectCategoryKey, projectKey } from '@/services/texts';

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

function toProject(source: ProjectSource, texts: Texts): Project {
  const role = texts.find(projectKey(source.slug, 'role'));
  const details = texts.list(projectKey(source.slug, 'details'));

  return {
    slug: source.slug,
    title: texts.text(projectKey(source.slug, 'title')),
    summary: texts.text(projectKey(source.slug, 'summary')),
    category: source.category.id,
    skills: source.skills.map(({ id, name, level, icon }) => ({
      id,
      name,
      level,
      ...(icon !== undefined && { icon }),
    })),
    links: source.links.map((link) => ({
      label: texts.text(linkKey(link.kind)),
      href: link.href,
    })),
    period: source.period,
    ongoing: source.period.to === undefined,
    ...(role !== undefined && { role }),
    featured: source.featured ?? false,
    draft: source.draft ?? false,
    ...(details.length > 0 && { details }),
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
  texts: Texts,
  { includeDrafts = false, category, skill, featured }: ProjectSelection = {},
): readonly Project[] {
  return visibleProjectSources(sources, includeDrafts)
    .map((source) => toProject(source, texts))
    .filter(
      (project) =>
        (category === undefined || project.category === category) &&
        (skill === undefined || project.skills.some(({ id }) => id === skill)) &&
        (featured === undefined || project.featured === featured),
    )
    .sort(byRelevance);
}

export function selectProjectCategories(
  sources: readonly ProjectSource[],
  categories: readonly string[],
  texts: Texts,
  includeDrafts = false,
): readonly ProjectCategoryCount[] {
  const visible = visibleProjectSources(sources, includeDrafts);

  return categories
    .map((id) => ({
      id,
      label: texts.text(projectCategoryKey(id)),
      count: visible.filter((source) => source.category.id === id).length,
    }))
    .filter((category) => category.count > 0);
}
