import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const { csharp, dotnet } = SKILLS;

export default defineProject({
  category: 'desktop',
  skills: [csharp, dotnet],
  links: [],
  period: { from: '2025-04', to: '2025-05' },
});
