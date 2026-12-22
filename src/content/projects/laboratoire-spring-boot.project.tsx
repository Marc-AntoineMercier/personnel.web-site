import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const {
  java,
  'spring-boot': springBoot,
  redis,
  graphql,
  jwt,
  postgresql,
  mariadb,
  docker,
  sql,
} = SKILLS;

const { api } = PROJECT_CATEGORIES;

export default defineProject({
  category: api,
  skills: [
    java,
    springBoot,
    redis,
    graphql,
    jwt,
    postgresql,
    mariadb,
    docker,
    sql,
  ],
  links: [],
  period: { from: '2025-10', to: '2026-04' },
});
