import { defineProject } from '@/services/projects/project.define';

export default defineProject({
  title: {
    fr: 'Exemple : API',
    en: 'Example: API',
  },
  summary: {
    fr: 'Projet de démonstration sans rôle ni texte détaillé.',
    en: 'Demo project without a role or detailed text.',
  },
  category: 'api',
  skills: ['typescript', 'vitest'],
  links: [],
  period: { from: '2026-01', to: '2026-03' },
  draft: true,
});
