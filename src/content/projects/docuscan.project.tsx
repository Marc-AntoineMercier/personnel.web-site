import { SKILLS } from '@/content/skills';
import { defineProject } from '@/services/projects/project.define';

const {
  typescript,
  vue,
  nuxt,
  tailwind,
  vitest,
  csharp,
  dotnet,
  postgresql,
  docker,
  'github-actions': githubActions,
} = SKILLS;

export default defineProject({
  category: 'web',
  skills: [
    typescript,
    vue,
    nuxt,
    tailwind,
    vitest,
    csharp,
    dotnet,
    postgresql,
    docker,
    githubActions,
  ],
  links: [],
  period: { from: '2026-12' },
  featured: true,
});
