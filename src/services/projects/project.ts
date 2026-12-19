import { PROJECT_CATEGORIES } from '@/content/categories';
import { textsFor } from '@/contexts/i18n/i18n.translate';
import { projectCategoryKey } from '@/services/texts';

import { readProjectSources } from './project.content';
import {
  selectProjectCategories,
  selectProjects,
  visibleProjectSources,
} from './project.select';
import type {
  Project,
  ProjectCategoryCount,
  ProjectFilter,
  ProjectSource,
} from './project.types';

const SOURCES = readProjectSources();
const INCLUDE_DRAFTS = import.meta.env.DEV;

export function getProjects(
  locale: string,
  filter: ProjectFilter = {},
): readonly Project[] {
  return selectProjects(SOURCES, textsFor(locale), {
    ...filter,
    includeDrafts: INCLUDE_DRAFTS,
  });
}

export function getProject(slug: string, locale: string): Project | undefined {
  return getProjects(locale).find((project) => project.slug === slug);
}

export function getProjectCategories(
  locale: string,
): readonly ProjectCategoryCount[] {
  return selectProjectCategories(
    SOURCES,
    PROJECT_CATEGORIES,
    textsFor(locale),
    INCLUDE_DRAFTS,
  );
}

export function getVisibleProjectSources(): readonly ProjectSource[] {
  return visibleProjectSources(SOURCES, INCLUDE_DRAFTS);
}

export function getProjectCategoryLabel(id: string, locale: string): string {
  return PROJECT_CATEGORIES.some((category) => category === id)
    ? textsFor(locale).text(projectCategoryKey(id))
    : id;
}
