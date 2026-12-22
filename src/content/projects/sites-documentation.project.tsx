import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const {
  docusaurus,
  mkdocs,
  typescript,
  'github-actions': githubActions,
} = SKILLS;

const { web } = PROJECT_CATEGORIES;

export default defineProject({
  category: web,
  skills: [docusaurus, mkdocs, typescript, githubActions],
  links: [],
  period: { from: '2026-04', to: '2026-04' },
});
