import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';
import { LOCALES } from '@/contexts/i18n/i18n.locales';
import { readExact } from '@/contexts/i18n/i18n.translate';
import { LINK_KINDS } from '@/services/texts';

import { parseProject, type ProjectRegistry } from './project.parse';
import { checkProjectTexts, type ProjectTextRegistry } from './project.texts';
import type { ProjectSource } from './project.types';

type ProjectModule = { readonly default: unknown };

const FILE = /\/([^/]+)\.project\.tsx$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const PROJECT_MODULES = import.meta.glob<ProjectModule>('/src/content/projects/*.project.tsx', {
  eager: true,
});

const PROJECT_REGISTRY: ProjectRegistry = {
  skills: Object.keys(SKILLS),
  categories: Object.keys(PROJECT_CATEGORIES),
  linkKinds: LINK_KINDS,
};

const PROJECT_TEXTS: ProjectTextRegistry = {
  locales: Object.keys(LOCALES),
  read: readExact,
};

function slugOf(file: string): string {
  const slug = FILE.exec(file)?.[1];

  if (slug === undefined || !SLUG.test(slug)) {
    throw new Error(
      `Project file "${file}" must be named <slug>.project.tsx with a kebab-case slug`,
    );
  }

  return slug;
}

export function readProjectSources(
  modules: Readonly<Record<string, ProjectModule>> = PROJECT_MODULES,
  registry: ProjectRegistry = PROJECT_REGISTRY,
  texts: ProjectTextRegistry = PROJECT_TEXTS,
): readonly ProjectSource[] {
  const slugs = new Set<string>();

  return Object.entries(modules).map(([file, module]) => {
    const slug = slugOf(file);

    if (slugs.has(slug)) throw new Error(`Duplicate project slug "${slug}" in ${file}`);
    slugs.add(slug);

    const shape = parseProject(file, module.default, registry);
    checkProjectTexts(file, slug, texts);

    return { ...shape, slug };
  });
}
