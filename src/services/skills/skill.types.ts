import type { SKILL_CATEGORIES } from '@/content/categories';
import type { SKILLS } from '@/content/skills';

export const SKILL_LEVELS = ['core', 'practiced', 'learning'] as const;

export type SkillLevel = (typeof SKILL_LEVELS)[number];

export type SkillCategoryId = keyof typeof SKILL_CATEGORIES;

export type SkillId = keyof typeof SKILLS;

export type SkillDefinition = {
  readonly name: string;
  readonly category: SkillCategoryId;
  readonly level: SkillLevel;
};
