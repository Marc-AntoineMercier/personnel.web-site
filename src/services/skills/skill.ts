import { SKILL_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { textsFor } from '@/contexts/i18n/i18n.translate';
import { getVisibleProjectSources } from '@/services/projects/project';

import { selectSkillGroups } from './skill.select';
import type { SkillGroup, SkillIcon, SkillId } from './skill.types';

export function getSkillGroups(locale: string): readonly SkillGroup[] {
  return selectSkillGroups({
    skills: SKILLS,
    categories: SKILL_CATEGORIES,
    projects: getVisibleProjectSources(),
    texts: textsFor(locale),
  });
}

export function getSkillIcon(id: string): SkillIcon | undefined {
  return Object.hasOwn(SKILLS, id) ? SKILLS[id as SkillId].icon : undefined;
}

export function getSkillName(id: string): string {
  return Object.hasOwn(SKILLS, id) ? SKILLS[id as SkillId].name : id;
}
