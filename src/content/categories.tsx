import type { Localized } from '@/services/localized';

export const PROJECT_CATEGORIES = {
  web: { fr: 'Web', en: 'Web' },
  mobile: { fr: 'Mobile', en: 'Mobile' },
  api: { fr: 'API', en: 'API' },
  desktop: { fr: 'Bureau', en: 'Desktop' },
  games: { fr: 'Jeux', en: 'Games' },
  iot: { fr: 'IoT', en: 'IoT' },
} as const satisfies Readonly<Record<string, Localized<string>>>;

export const SKILL_CATEGORIES = {
  languages: { fr: 'Langages', en: 'Languages' },
  frontend: { fr: 'Interfaces', en: 'Frontend' },
  backend: { fr: 'Serveur', en: 'Backend' },
  mobile: { fr: 'Mobile', en: 'Mobile' },
  databases: { fr: 'Bases de données', en: 'Databases' },
  devops: { fr: 'Livraison et infra', en: 'Cloud & DevOps' },
  testing: { fr: 'Tests et docs', en: 'Testing & docs' },
  tools: { fr: 'Outils', en: 'Tools' },
  games: { fr: 'Jeux et 3D', en: 'Games & 3D' },
  hardware: { fr: 'Matériel et IoT', en: 'Hardware & IoT' },
} as const satisfies Readonly<Record<string, Localized<string>>>;
