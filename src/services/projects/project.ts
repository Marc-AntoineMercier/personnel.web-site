import { PROJECT_CATEGORIES } from '@/content/categories';
import { localize } from '@/services/localized';

import { readProjectSources } from './project.content';
import {
  selectProjectCategories,
  selectProjects,
  visibleProjectSources,
} from './project.select';
import type {
  Project,
  ProjectCategoryCount,
  ProjectCategoryId,
  ProjectFilter,
  ProjectSource,
} from './project.types';

const SOURCES = readProjectSources();
const INCLUDE_DRAFTS = import.meta.env.DEV;

export function getProjects(
  locale: string,
  filter: ProjectFilter = {},
): readonly Project[] {
  return selectProjects(SOURCES, locale, {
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
    locale,
    INCLUDE_DRAFTS,
  );
}

export function getVisibleProjectSources(): readonly ProjectSource[] {
  return visibleProjectSources(SOURCES, INCLUDE_DRAFTS);
}

export function getProjectCategoryLabel(id: string, locale: string): string {
  return Object.hasOwn(PROJECT_CATEGORIES, id)
    ? localize(PROJECT_CATEGORIES[id as ProjectCategoryId], locale)
    : id;
}
