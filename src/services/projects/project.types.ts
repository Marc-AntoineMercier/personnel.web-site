import type { ProjectCategory, ProjectCategoryId } from '@/content/categories';
import type { ProjectSkill, Skill } from '@/services/skills';
import type { LinkKind } from '@/services/texts';

export type { ProjectCategory, ProjectCategoryId };

export type ProjectPeriod = {
  readonly from: string;
  readonly to?: string;
};

export type ProjectShape<
  Category extends { readonly id: string } = { readonly id: string },
  Item extends Skill = Skill,
  Kind extends string = string,
> = {
  readonly category: Category;
  readonly skills: readonly Item[];
  readonly links: readonly {
    readonly kind: Kind;
    readonly href: string;
  }[];
  readonly period: ProjectPeriod;
  readonly featured?: boolean;
  readonly draft?: boolean;
};

export type ProjectDefinition = ProjectShape<ProjectCategory, Skill, LinkKind>;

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
  readonly skills: readonly ProjectSkill[];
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
