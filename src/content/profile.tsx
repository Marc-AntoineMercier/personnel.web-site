import { defineProfile } from '@/services/profile/profile.define';

export const PROFILE = defineProfile({
  name: 'Marc-Antoine Mercier',
  availability: { open: true },
  careerStart: '2026',
  contact: {
    email: 'marc.mercier.mam@gmail.com',
    channels: [
      {
        kind: 'github',
        href: 'https://github.com/Marc-AntoineMercier',
      },
    ],
  },
});
