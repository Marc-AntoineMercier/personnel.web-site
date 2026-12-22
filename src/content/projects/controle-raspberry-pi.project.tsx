import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const { java, 'spring-boot': springBoot } = SKILLS;

const { iot } = PROJECT_CATEGORIES;

export default defineProject({
  category: iot,
  skills: [java, springBoot],
  links: [],
  period: { from: '2025-01', to: '2025-01' },
});
