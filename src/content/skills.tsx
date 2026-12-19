import {
  siGithubactions,
  siSolid,
  siTailwindcss,
  siTypescript,
  siVite,
  siVitest,
} from 'simple-icons';
import { defineSkill } from '@/services/skills/skill.define';

export const SKILLS = {
  typescript: defineSkill({
    name: 'TypeScript',
    category: 'languages',
    level: 'core',
    icon: siTypescript,
  }),
  solid: defineSkill({
    name: 'Solid',
    category: 'frontend',
    level: 'core',
    icon: siSolid,
  }),
  tailwind: defineSkill({
    name: 'Tailwind CSS',
    category: 'frontend',
    level: 'practiced',
    icon: siTailwindcss,
  }),
  vite: defineSkill({
    name: 'Vite',
    category: 'tools',
    level: 'practiced',
    icon: siVite,
  }),
  vitest: defineSkill({
    name: 'Vitest',
    category: 'testing',
    level: 'practiced',
    icon: siVitest,
  }),
  'github-actions': defineSkill({
    name: 'GitHub Actions',
    category: 'devops',
    level: 'practiced',
    icon: siGithubactions,
  }),
} as const;
