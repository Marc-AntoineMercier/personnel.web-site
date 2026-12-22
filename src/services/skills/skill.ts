import { SKILL_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { textsFor } from '@/contexts/i18n/i18n.translate';
import { getVisibleProjectSources } from '@/services/projects/project';

import { selectSkillGroups } from './skill.select';
import type { SkillGroup } from './skill.types';

export function getSkillGroups(locale: string): readonly SkillGroup[] {
  return selectSkillGroups({
    skills: SKILLS,
    categories: Object.keys(SKILL_CATEGORIES),
    projects: getVisibleProjectSources(),
    texts: textsFor(locale),
  });
}
