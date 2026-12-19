import { defineProject } from '@/services/projects/project.define';

export default defineProject({
  title: {
    fr: 'Exemple : application web',
    en: 'Example: web application',
  },
  summary: {
    fr: 'Projet de démonstration qui montre le format d’un fichier projet.',
    en: 'Demo project that shows the format of a project file.',
  },
  category: 'web',
  skills: ['typescript', 'solid', 'tailwind'],
  links: [
    {
      label: { fr: 'Code source', en: 'Source code' },
      href: 'https://github.com/Marc-AntoineMercier/personnel.web-site',
    },
  ],
  period: { from: '2026-12' },
  role: {
    fr: 'Rôle de démonstration',
    en: 'Demo role',
  },
  featured: true,
  draft: true,
  Details: {
    fr: () => <p>Texte détaillé de démonstration, en français.</p>,
    en: () => <p>Demo detailed text, in English.</p>,
  },
});
