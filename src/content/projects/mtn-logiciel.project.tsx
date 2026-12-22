import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const {
  java,
  'spring-boot': springBoot,
  javascript,
  react,
  bootstrap,
  jenkins,
  docker,
  git,
} = SKILLS;

export default defineProject({
  category: 'web',
  skills: [
    java,
    springBoot,
    javascript,
    react,
    bootstrap,
    jenkins,
    docker,
    git,
  ],
  links: [],
  period: { from: '2025-08', to: '2025-10' },
});
