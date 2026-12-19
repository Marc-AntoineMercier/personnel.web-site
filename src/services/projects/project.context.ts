import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { localize } from '@/services/localized';

import type { SearchContext } from './project.search';

export function getSearchContext(locale: string): SearchContext {
  return {
    skills: Object.fromEntries(
      Object.entries(SKILLS).map(([id, skill]) => [
        id,
        { name: skill.name, level: skill.level },
      ]),
    ),
    categories: Object.fromEntries(
      Object.entries(PROJECT_CATEGORIES).map(([id, label]) => [
        id,
        localize(label, locale),
      ]),
    ),
  };
}
