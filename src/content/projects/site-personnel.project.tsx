import { defineProject } from '@/services/projects/project.define';

export default defineProject({
  category: 'web',
  skills: [
    'typescript',
    'solid',
    'tailwind',
    'vite',
    'vitest',
    'github-actions',
    'git',
  ],
  links: [
    {
      kind: 'source',
      href: 'https://github.com/Marc-AntoineMercier/personnel.web-site',
    },
  ],
  period: { from: '2026-12' },
  featured: true,
});
