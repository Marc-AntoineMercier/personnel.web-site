import { PROJECT_CATEGORIES } from '@/content/categories';
import { SKILLS } from '@/content/skills';

import { parseProject, type ProjectRegistry } from './project.parse';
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
): readonly ProjectSource[] {
  const slugs = new Set<string>();

  return Object.entries(modules).map(([file, module]) => {
    const slug = slugOf(file);

    if (slugs.has(slug)) throw new Error(`Duplicate project slug "${slug}" in ${file}`);
    slugs.add(slug);

    return { ...parseProject(file, module.default, registry), slug };
  });
}
