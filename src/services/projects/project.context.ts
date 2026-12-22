import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { textsFor } from '@/contexts/i18n/i18n.translate';
import { projectCategoryKey } from '@/services/texts';

import type { SearchContext } from './project.search';

export function getSearchContext(locale: string): SearchContext {
  const texts = textsFor(locale);

  return {
    skills: Object.fromEntries(
      Object.entries(SKILLS).map(([id, skill]) => [
        id,
        { name: skill.name, level: skill.level },
      ]),
    ),
    categories: Object.fromEntries(
      Object.keys(PROJECT_CATEGORIES).map((id) => [id, texts.text(projectCategoryKey(id))]),
    ),
  };
}
