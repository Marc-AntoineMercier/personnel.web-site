import { vi } from 'vitest';

import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import type { ProjectSource } from '@/services/projects/project.types';

const CONTENT = '@/services/projects/project.content';

const [publishedCategory, draftCategory] = Object.keys(PROJECT_CATEGORIES) as [string, string];
const [publishedSkill, draftSkill] = Object.keys(SKILLS) as [string, string];

const both = (text: string) => ({ fr: text, en: text });

function fixture(slug: string, category: string, skill: string, draft: boolean): ProjectSource {
  return {
    slug,
    title: both(slug),
    summary: both(slug),
    category,
    skills: [skill],
    links: [],
    period: { from: '2026-01' },
    draft,
  };
}

export const PUBLISHED_SKILL = publishedSkill;
export const DRAFT_SKILL = draftSkill;
export const PUBLISHED_CATEGORY = publishedCategory;
export const DRAFT_CATEGORY = draftCategory;

export const PUBLISHED_PROJECT = fixture('fixture-published', publishedCategory, publishedSkill, false);
export const DRAFT_PROJECT = fixture('fixture-draft', draftCategory, draftSkill, true);

export function mockProjectContent(sources: readonly ProjectSource[]) {
  vi.doMock(CONTENT, () => ({ readProjectSources: () => sources }));
}

export function unmockProjectContent() {
  vi.doUnmock(CONTENT);
}
