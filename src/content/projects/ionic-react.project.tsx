import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const { ionic, capacitor, react, typescript, cypress, vitest } = SKILLS;

export default defineProject({
  category: 'mobile',
  skills: [
    ionic,
    capacitor,
    react,
    typescript,
    cypress,
    vitest,
  ],
  links: [],
  period: { from: '2025-04', to: '2025-05' },
});
