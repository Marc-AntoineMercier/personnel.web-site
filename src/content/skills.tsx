import { defineSkill } from '@/services/skills/skill.define';

import githubActions from './logos/github-actions.svg';
import solid from './logos/solid.svg';
import tailwindcss from './logos/tailwindcss.svg';
import typescript from './logos/typescript.svg';
import vite from './logos/vite.svg';
import vitest from './logos/vitest.svg';

export const SKILLS = {
  typescript: defineSkill({
    name: 'TypeScript',
    category: 'languages',
    level: 'core',
    icon: typescript,
  }),
  solid: defineSkill({
    name: 'Solid',
    category: 'frontend',
    level: 'core',
    icon: solid,
  }),
  tailwind: defineSkill({
    name: 'Tailwind CSS',
    category: 'frontend',
    level: 'practiced',
    icon: tailwindcss,
  }),
  vite: defineSkill({
    name: 'Vite',
    category: 'tools',
    level: 'practiced',
    icon: vite,
  }),
  vitest: defineSkill({
    name: 'Vitest',
    category: 'testing',
    level: 'practiced',
    icon: vitest,
  }),
  'github-actions': defineSkill({
    name: 'GitHub Actions',
    category: 'devops',
    level: 'practiced',
    icon: githubActions,
  }),
} as const;
