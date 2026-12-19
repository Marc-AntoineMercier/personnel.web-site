import { defineProfile } from '@/services/profile/profile.define';

export const PROFILE = defineProfile({
  name: 'Marc-Antoine Mercier',
  availability: { open: false },
  careerStart: '2026',
  contact: {
    email: 'contact@example.com',
    channels: [
      {
        kind: 'github',
        href: 'https://github.com/Marc-AntoineMercier',
      },
    ],
  },
});
