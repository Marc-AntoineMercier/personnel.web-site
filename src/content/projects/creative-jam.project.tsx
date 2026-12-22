import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const { godot } = SKILLS;

const { games } = PROJECT_CATEGORIES;

export default defineProject({
  category: games,
  skills: [godot],
  links: [],
  period: { from: '2026-09', to: '2026-09' },
});
