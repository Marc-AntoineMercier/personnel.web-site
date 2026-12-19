import { defineProject } from '@/services/projects/project.define';

export default defineProject({
  title: {
    fr: 'Exemple : API',
    en: 'Example: API',
  },
  summary: {
    fr: 'Texte de présentation à écrire.',
    en: 'Presentation text to write.',
  },
  category: 'api',
  skills: ['typescript', 'vitest', 'github-actions'],
  links: [],
  period: { from: '2026-01', to: '2026-03' },
  featured: true,
});
