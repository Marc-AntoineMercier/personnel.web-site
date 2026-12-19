import type { Component } from 'solid-js';

import type { PROJECT_CATEGORIES } from '@/content/categories';
import type { Localized } from '@/services/localized';
import type { SkillId } from '@/services/skills';

export type ProjectLink = {
  readonly label: Localized<string>;
  readonly href: string;
};

export type ProjectPeriod = {
  readonly from: string;
  readonly to?: string;
};

export type ProjectDetails = Component;

export type ProjectShape<
  Category extends string = string,
  Skill extends string = string,
> = {
  readonly title: Localized<string>;
  readonly summary: Localized<string>;
  readonly category: Category;
  readonly skills: readonly Skill[];
  readonly links: readonly ProjectLink[];
  readonly period: ProjectPeriod;
  readonly role?: Localized<string>;
  readonly featured?: boolean;
  readonly draft?: boolean;
  readonly Details?: Localized<ProjectDetails>;
};

export type ProjectCategoryId = keyof typeof PROJECT_CATEGORIES;

export type ProjectDefinition = ProjectShape<ProjectCategoryId, SkillId>;

export type ProjectSource = ProjectShape & {
  readonly slug: string;
};
