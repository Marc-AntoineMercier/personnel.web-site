import { defineSkill } from '@/services/skills/skill.define';

export const SKILLS = {
  typescript: defineSkill({
    name: 'TypeScript',
    category: 'languages',
    level: 'practiced',
  }),
  solid: defineSkill({
    name: 'Solid',
    category: 'frontend',
    level: 'practiced',
  }),
  tailwind: defineSkill({
    name: 'Tailwind CSS',
    category: 'frontend',
    level: 'practiced',
  }),
  vite: defineSkill({
    name: 'Vite',
    category: 'tools',
    level: 'practiced',
  }),
  vitest: defineSkill({
    name: 'Vitest',
    category: 'testing',
    level: 'practiced',
  }),
  'github-actions': defineSkill({
    name: 'GitHub Actions',
    category: 'devops',
    level: 'practiced',
  }),
} as const;
