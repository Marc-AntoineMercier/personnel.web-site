import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const {
  typescript,
  nestjs,
  mongodb,
  jwt,
  swagger,
  jest,
  docker,
  python,
  airflow,
  postgresql,
  redis,
  sql,
} = SKILLS;

const { api } = PROJECT_CATEGORIES;

export default defineProject({
  category: api,
  skills: [
    typescript,
    nestjs,
    mongodb,
    jwt,
    swagger,
    jest,
    docker,
    python,
    airflow,
    postgresql,
    redis,
    sql,
  ],
  links: [],
  period: { from: '2025-10', to: '2025-12' },
});
