import { defineProfile } from '@/services/profile/profile.define';

export const PROFILE = defineProfile({
  name: 'Marc-Antoine Mercier',
  roles: { fr: ['Développeur'], en: ['Developer'] },
  headline: { fr: 'À écrire.', en: 'To write.' },
  bio: { fr: ['À écrire.'], en: ['To write.'] },
  availability: {
    open: false,
    label: { fr: 'À définir', en: 'To define' },
  },
  careerStart: '2026',
  contact: {
    email: 'contact@example.com',
    channels: [
      {
        label: { fr: 'GitHub', en: 'GitHub' },
        href: 'https://github.com/Marc-AntoineMercier',
      },
    ],
  },
});
