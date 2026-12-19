import { defineProject } from '@/services/projects/project.define';

export default defineProject({
  title: {
    fr: 'Exemple : jeu',
    en: 'Example: game',
  },
  summary: {
    fr: 'Texte de présentation à écrire.',
    en: 'Presentation text to write.',
  },
  category: 'games',
  skills: ['typescript'],
  links: [],
  period: { from: '2024-09', to: '2025-02' },
});
