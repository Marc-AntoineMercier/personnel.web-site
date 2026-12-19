import { defineProject } from '@/services/projects/project.define';

export default defineProject({
  title: {
    fr: 'Exemple : application mobile',
    en: 'Example: mobile application',
  },
  summary: {
    fr: 'Texte de présentation à écrire.',
    en: 'Presentation text to write.',
  },
  category: 'mobile',
  skills: ['typescript', 'vite'],
  links: [],
  period: { from: '2025-06', to: '2025-11' },
  featured: true,
});
