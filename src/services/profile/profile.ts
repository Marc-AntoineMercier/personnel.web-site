import { PROFILE } from '@/content/profile';
import { SKILLS } from '@/content/skills';
import { textsFor } from '@/contexts/i18n/i18n.translate';
import { getVisibleProjectSources } from '@/services/projects/project';

import { selectProfile } from './profile.select';
import { computeStats } from './stats';
import type { Profile, SiteStats } from './profile.types';

export function getProfile(locale: string): Profile {
  return selectProfile(PROFILE, textsFor(locale));
}

export function getStats(now: Date = new Date()): SiteStats {
  return computeStats({
    projectCount: getVisibleProjectSources().length,
    careerStart: PROFILE.careerStart,
    learningCount: Object.values(SKILLS).filter(
      (skill) => skill.level === 'learning',
    ).length,
    now,
  });
}
