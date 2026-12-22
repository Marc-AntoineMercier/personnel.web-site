import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const { angular, typescript, java, 'spring-boot': springBoot, docker } = SKILLS;

const { web } = PROJECT_CATEGORIES;

export default defineProject({
  category: web,
  skills: [
    angular,
    typescript,
    java,
    springBoot,
    docker,
  ],
  links: [],
  period: { from: '2025-06', to: '2025-06' },
});
