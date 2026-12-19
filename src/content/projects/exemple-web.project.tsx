import { defineProject } from '@/services/projects/project.define';

export default defineProject({
  title: {
    fr: 'Exemple : application web',
    en: 'Example: web application',
  },
  summary: {
    fr: 'Texte de présentation à écrire.',
    en: 'Presentation text to write.',
  },
  category: 'web',
  skills: ['typescript', 'solid', 'tailwind', 'vite'],
  links: [
    {
      label: { fr: 'Code source', en: 'Source code' },
      href: 'https://github.com/Marc-AntoineMercier/personnel.web-site',
    },
  ],
  period: { from: '2026-12' },
  role: {
    fr: 'Rôle à écrire',
    en: 'Role to write',
  },
  featured: true,
  Details: {
    fr: () => (
      <>
        <p>Description détaillée à écrire.</p>
        <p>Ce texte peut contenir plusieurs paragraphes.</p>
      </>
    ),
    en: () => (
      <>
        <p>Detailed description to write.</p>
        <p>This text can contain several paragraphs.</p>
      </>
    ),
  },
});
