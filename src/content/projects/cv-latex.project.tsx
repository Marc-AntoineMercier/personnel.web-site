import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const { latex } = SKILLS;

export default defineProject({
  category: 'documents',
  skills: [latex],
  links: [],
  period: { from: '2026-09', to: '2026-10' },
});
