import { LOCALES, REFERENCE_LOCALE } from '@/contexts/i18n/i18n.locales';
import type { RawDictionary } from '@/contexts/i18n/i18n.types';

export type LinkKind = keyof RawDictionary['content']['links'];

export const LINK_KINDS = Object.keys(
  LOCALES[REFERENCE_LOCALE].content.links,
) as readonly LinkKind[];

export type ProjectTextField = 'title' | 'summary' | 'role' | 'details';

export type ProfileTextField =
  | 'roles'
  | 'headline'
  | 'bio'
  | 'quote'
  | 'availability';

export function projectKey(slug: string, field: ProjectTextField): string {
  return `content.projects.${slug}.${field}`;
}

export function linkKey(kind: string): string {
  return `content.links.${kind}`;
}

export function projectCategoryKey(id: string): string {
  return `content.projectCategories.${id}`;
}

export function skillCategoryKey(id: string): string {
  return `content.skillCategories.${id}`;
}

export function profileKey(field: ProfileTextField): string {
  return `content.profile.${field}`;
}
