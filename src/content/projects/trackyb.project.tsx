import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const { react, mui, bootstrap, docker, git, mysql, sql } = SKILLS;

const { web } = PROJECT_CATEGORIES;

export default defineProject({
  category: web,
  skills: [
    react,
    mui,
    bootstrap,
    docker,
    git,
    mysql,
    sql,
  ],
  links: [],
  period: { from: '2025-01', to: '2025-04' },
});
