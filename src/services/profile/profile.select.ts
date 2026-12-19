import type { Texts } from '@/contexts/i18n/i18n.translate';
import { linkKey, profileKey } from '@/services/texts';

import type { Profile, ProfileDefinition } from './profile.types';

export function selectProfile(
  definition: ProfileDefinition,
  texts: Texts,
): Profile {
  const quote = texts.find(profileKey('quote'));

  return {
    name: definition.name,
    roles: texts.list(profileKey('roles')),
    headline: texts.text(profileKey('headline')),
    bio: texts.list(profileKey('bio')),
    ...(quote !== undefined && { quote }),
    availability: {
      open: definition.availability.open,
      label: texts.text(profileKey('availability')),
    },
    careerStart: definition.careerStart,
    contact: {
      email: definition.contact.email,
      channels: definition.contact.channels.map((channel) => ({
        label: texts.text(linkKey(channel.kind)),
        href: channel.href,
      })),
    },
  };
}
