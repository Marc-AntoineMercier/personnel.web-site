import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const { python, 'raspberry-pi': raspberryPi } = SKILLS;

const { iot } = PROJECT_CATEGORIES;

export default defineProject({
  category: iot,
  skills: [python, raspberryPi],
  links: [],
  period: { from: '2025-01', to: '2025-05' },
});
