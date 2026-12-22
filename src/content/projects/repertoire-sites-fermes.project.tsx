import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const {
  react,
  typescript,
  mui,
  vite,
  'github-actions': githubActions,
  html,
  css,
} = SKILLS;

const { web } = PROJECT_CATEGORIES;

export default defineProject({
  category: web,
  skills: [
    react,
    typescript,
    mui,
    vite,
    githubActions,
    html,
    css,
  ],
  links: [
    {
      kind: 'source',
      href: 'https://github.com/Marc-AntoineMercier/graphisme.design.web',
    },
  ],
  period: { from: '2026-04', to: '2026-05' },
});
