import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const { terraform, aws } = SKILLS;

export default defineProject({
  category: 'cloud',
  skills: [terraform, aws],
  links: [],
  period: { from: '2025-05', to: '2025-05' },
});
