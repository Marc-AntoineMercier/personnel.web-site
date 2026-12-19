import type { ProjectCategoryId } from '@/content/categories';
import type { SkillId } from '@/services/skills';
import type { LinkKind } from '@/services/texts';

export type { ProjectCategoryId };

export type ProjectPeriod = {
  readonly from: string;
  readonly to?: string;
};

export type ProjectShape<
  Category extends string = string,
  Skill extends string = string,
  Kind extends string = string,
> = {
  readonly category: Category;
  readonly skills: readonly Skill[];
  readonly links: readonly {
    readonly kind: Kind;
    readonly href: string;
  }[];
  readonly period: ProjectPeriod;
  readonly featured?: boolean;
  readonly draft?: boolean;
};

export type ProjectDefinition = ProjectShape<ProjectCategoryId, SkillId, LinkKind>;

export type ProjectSource = ProjectShape & {
  readonly slug: string;
};

export type ProjectFilter = {
  readonly category?: string;
  readonly skill?: string;
  readonly featured?: boolean;
};

export type ProjectSelection = ProjectFilter & {
  readonly includeDrafts?: boolean;
};

export type Project = {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly category: string;
  readonly skills: readonly string[];
  readonly links: readonly {
    readonly label: string;
    readonly href: string;
  }[];
  readonly period: ProjectPeriod;
  readonly ongoing: boolean;
  readonly role?: string;
  readonly featured: boolean;
  readonly draft: boolean;
  readonly details?: readonly string[];
};

export type ProjectCategoryCount = {
  readonly id: string;
  readonly label: string;
  readonly count: number;
};
