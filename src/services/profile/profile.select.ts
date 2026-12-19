import { localize } from '@/services/localized';

import type { Profile, ProfileDefinition } from './profile.types';

export function selectProfile(
  definition: ProfileDefinition,
  locale: string,
): Profile {
  return {
    name: definition.name,
    roles: localize(definition.roles, locale),
    headline: localize(definition.headline, locale),
    bio: localize(definition.bio, locale),
    ...(definition.quote && { quote: localize(definition.quote, locale) }),
    availability: {
      open: definition.availability.open,
      label: localize(definition.availability.label, locale),
    },
    careerStart: definition.careerStart,
    contact: {
      email: definition.contact.email,
      channels: definition.contact.channels.map((channel) => ({
        label: localize(channel.label, locale),
        href: channel.href,
      })),
    },
  };
}
