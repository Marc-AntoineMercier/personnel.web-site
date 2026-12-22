import { LOCALES, REFERENCE_LOCALE } from '@/contexts/i18n/i18n.locales';
import type { RawDictionary } from '@/contexts/i18n/i18n.types';

type Content = RawDictionary['content'];

export type ProjectCategoryId = keyof Content['projectCategories'];

export type SkillCategoryId = keyof Content['skillCategories'];

const reference = LOCALES[REFERENCE_LOCALE].content;

function identify<const T extends Readonly<Record<string, unknown>>>(
  dictionary: T,
): { readonly [K in keyof T & string]: { readonly id: K } } {
  return Object.fromEntries(Object.keys(dictionary).map((id) => [id, { id }])) as {
    readonly [K in keyof T & string]: { readonly id: K };
  };
}

export const PROJECT_CATEGORIES = identify(reference.projectCategories);

export const SKILL_CATEGORIES = identify(reference.skillCategories);

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[ProjectCategoryId];

export type SkillCategory = (typeof SKILL_CATEGORIES)[SkillCategoryId];
