import { LOCALES, REFERENCE_LOCALE } from '@/contexts/i18n/i18n.locales';
import type { RawDictionary } from '@/contexts/i18n/i18n.types';

type Content = RawDictionary['content'];

export type ProjectCategoryId = keyof Content['projectCategories'];

export type SkillCategoryId = keyof Content['skillCategories'];

const reference = LOCALES[REFERENCE_LOCALE].content;

export const PROJECT_CATEGORIES = Object.keys(
  reference.projectCategories,
) as readonly ProjectCategoryId[];

export const SKILL_CATEGORIES = Object.keys(
  reference.skillCategories,
) as readonly SkillCategoryId[];
