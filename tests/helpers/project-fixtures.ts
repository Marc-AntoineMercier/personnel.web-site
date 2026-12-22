import { vi } from 'vitest';

import { PROJECT_CATEGORIES, type ProjectCategory } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import type { ProjectSource } from '@/services/projects/project.types';
import type { Skill } from '@/services/skills';

const CONTENT = '@/services/projects/project.content';
const LOCALES = '@/contexts/i18n/i18n.locales';

const [publishedCategory, draftCategory] = Object.values(PROJECT_CATEGORIES) as [
  ProjectCategory,
  ProjectCategory,
];
const [publishedSkill, draftSkill] = Object.values(SKILLS) as [Skill, Skill];

export type ProjectTexts = {
  readonly title: string;
  readonly summary: string;
  readonly role?: string;
  readonly details?: readonly string[];
};

export type FixtureTexts = Readonly<Record<'fr' | 'en', ProjectTexts>>;

export const sameTexts = (texts: ProjectTexts): FixtureTexts => ({
  fr: texts,
  en: texts,
});

type Dictionary = Record<string, unknown>;

const state: {
  projects?: Record<string, FixtureTexts>;
  profile: Record<string, Record<string, unknown>>;
} = { profile: {} };

function fixture(slug: string, category: ProjectCategory, skill: Skill, draft: boolean): ProjectSource {
  return {
    slug,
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

function installDictionary() {
  vi.doMock(LOCALES, async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/contexts/i18n/i18n.locales')>();

    const LOCALES_WITH_FIXTURES = Object.fromEntries(
      Object.entries(actual.LOCALES).map(([code, dictionary]) => {
        const content = dictionary.content as unknown as Dictionary;
        const profile = content.profile as Dictionary;
        const projects = state.projects
          ? Object.fromEntries(
              Object.entries(state.projects).map(([slug, texts]) => [
                slug,
                texts[code as 'fr' | 'en'] ?? { title: slug, summary: slug },
              ]),
            )
          : content.projects;

        return [
          code,
          {
            ...dictionary,
            content: {
              ...content,
              profile: { ...profile, ...state.profile[code] },
              projects,
            },
          },
        ];
      }),
    );

    return { ...actual, LOCALES: LOCALES_WITH_FIXTURES };
  });
}

export function mockProjectContent(
  sources: readonly ProjectSource[],
  texts: Readonly<Record<string, FixtureTexts>> = {},
) {
  state.projects = Object.fromEntries(
    sources.map((source) => [
      source.slug,
      texts[source.slug] ?? sameTexts({ title: source.slug, summary: source.slug }),
    ]),
  );

  vi.doMock(CONTENT, () => ({ readProjectSources: () => sources }));
  installDictionary();
}

export function mockProfileTexts(
  texts: Readonly<Record<string, Readonly<Record<string, unknown>>>>,
) {
  state.profile = {};

  for (const [field, perLocale] of Object.entries(texts)) {
    for (const [code, value] of Object.entries(perLocale)) {
      (state.profile[code] ??= {})[field] = value;
    }
  }

  installDictionary();
}

export function unmockProjectContent() {
  state.projects = undefined;
  state.profile = {};
  vi.doUnmock(CONTENT);
  vi.doUnmock(LOCALES);
}
