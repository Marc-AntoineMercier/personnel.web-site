import type { SkillDefinition } from './skill.types';

export function defineSkill(skill: SkillDefinition): SkillDefinition {
  return skill;
}

export function identifySkills<const T extends Readonly<Record<string, SkillDefinition>>>(
  definitions: T,
): { readonly [K in keyof T]: T[K] & { readonly id: K & string } } {
  return Object.fromEntries(
    Object.entries(definitions).map(([id, definition]) => [id, { ...definition, id }]),
  ) as { readonly [K in keyof T]: T[K] & { readonly id: K & string } };
}
