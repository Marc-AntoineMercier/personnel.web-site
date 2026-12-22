import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const { typescript, express, mongodb, swagger, jest, postman } = SKILLS;

const { api } = PROJECT_CATEGORIES;

export default defineProject({
  category: api,
  skills: [
    typescript,
    express,
    mongodb,
    swagger,
    jest,
    postman,
  ],
  links: [],
  period: { from: '2025-10', to: '2025-10' },
});
