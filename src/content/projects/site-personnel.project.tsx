import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const {
  typescript,
  solid,
  tailwind,
  vite,
  vitest,
  'github-actions': githubActions,
  git,
} = SKILLS;

const { web } = PROJECT_CATEGORIES;

export default defineProject({
  category: web,
  skills: [
    typescript,
    solid,
    tailwind,
    vite,
    vitest,
    githubActions,
    git,
  ],
  links: [
    {
      kind: 'source',
      href: 'https://github.com/Marc-AntoineMercier/personnel.web-site',
    },
  ],
  period: { from: '2026-12' },
  featured: true,
});
