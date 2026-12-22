import type { SkillCategory, SkillCategoryId } from '@/content/categories';
import type { SKILLS } from '@/content/skills';

export type { SkillCategory, SkillCategoryId };

export const SKILL_LEVELS = ['core', 'practiced', 'learning'] as const;

export type SkillLevel = (typeof SKILL_LEVELS)[number];

export type SkillId = keyof typeof SKILLS;

export type SkillIcon = string;

export type SkillDefinition = {
  readonly name: string;
  readonly category: SkillCategory;
  readonly level: SkillLevel;
  readonly icon?: SkillIcon;
};

export type Skill = SkillDefinition & {
  readonly id: string;
};

export type ProjectSkill = {
  readonly id: string;
  readonly name: string;
  readonly level: SkillLevel;
  readonly icon?: SkillIcon;
};

export type SkillRecord = {
  readonly name: string;
  readonly category: { readonly id: string };
  readonly level: SkillLevel;
  readonly icon?: SkillIcon;
};

export type SkillEntry = {
  readonly id: string;
  readonly name: string;
  readonly level: SkillLevel;
  readonly icon?: SkillIcon;
  readonly projectCount: number;
  readonly projects: readonly string[];
};

export type HighlightedSkill = SkillEntry & {
  readonly category: string;
};

export type SkillHighlights = {
  readonly core: readonly HighlightedSkill[];
  readonly learning: readonly HighlightedSkill[];
};

export type SkillGroup = {
  readonly id: string;
  readonly label: string;
  readonly skills: readonly SkillEntry[];
};
