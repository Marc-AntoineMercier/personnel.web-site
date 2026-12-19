import { localize, type Localized } from '@/services/localized';

import {
  SKILL_LEVELS,
  type HighlightedSkill,
  type SkillEntry,
  type SkillGroup,
  type SkillHighlights,
  type SkillRecord,
} from './skill.types';

type SkillGroupsInput = {
  readonly skills: Readonly<Record<string, SkillRecord>>;
  readonly categories: Readonly<Record<string, Localized<string>>>;
  readonly projects: readonly {
    readonly slug: string;
    readonly skills: readonly string[];
  }[];
  readonly locale: string;
};

function groupProjectsBySkill(
  projects: SkillGroupsInput['projects'],
): ReadonlyMap<string, ReadonlySet<string>> {
  const slugsBySkill = new Map<string, Set<string>>();

  for (const project of projects) {
    for (const skill of project.skills) {
      const slugs = slugsBySkill.get(skill) ?? new Set<string>();
      slugs.add(project.slug);
      slugsBySkill.set(skill, slugs);
    }
  }

  return slugsBySkill;
}

function toSkillEntry(
  id: string,
  skill: SkillRecord,
  slugsBySkill: ReadonlyMap<string, ReadonlySet<string>>,
): SkillEntry {
  const slugs = [...(slugsBySkill.get(id) ?? [])].sort();

  return {
    id,
    name: skill.name,
    level: skill.level,
    ...(skill.icon && { icon: skill.icon }),
    projectCount: slugs.length,
    projects: slugs,
  };
}

function bySkillRelevance(a: SkillEntry, b: SkillEntry) {
  return (
    SKILL_LEVELS.indexOf(a.level) - SKILL_LEVELS.indexOf(b.level) ||
    b.projectCount - a.projectCount ||
    a.name.localeCompare(b.name)
  );
}

function byUsage(a: SkillEntry, b: SkillEntry) {
  return b.projectCount - a.projectCount || a.name.localeCompare(b.name);
}

export function selectSkillHighlights(
  groups: readonly SkillGroup[],
): SkillHighlights {
  const entries: readonly HighlightedSkill[] = groups
    .flatMap((group) =>
      group.skills.map((skill) => ({ ...skill, category: group.label })),
    )
    .sort(byUsage);

  return {
    core: entries.filter((skill) => skill.level === 'core'),
    learning: entries.filter((skill) => skill.level === 'learning'),
  };
}

export function selectSkillGroups({
  skills,
  categories,
  projects,
  locale,
}: SkillGroupsInput): readonly SkillGroup[] {
  const slugsBySkill = groupProjectsBySkill(projects);

  return Object.entries(categories)
    .map(([id, label]) => ({
      id,
      label: localize(label, locale),
      skills: Object.entries(skills)
        .filter(([, skill]) => skill.category === id)
        .map(([skillId, skill]) => toSkillEntry(skillId, skill, slugsBySkill))
        .sort(bySkillRelevance),
    }))
    .filter((group) => group.skills.length > 0);
}
