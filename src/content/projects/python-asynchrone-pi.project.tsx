import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const { python, 'raspberry-pi': raspberryPi } = SKILLS;

export default defineProject({
  category: 'iot',
  skills: [python, raspberryPi],
  links: [],
  period: { from: '2025-01', to: '2025-05' },
});
