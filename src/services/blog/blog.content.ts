import { parseFrontmatter } from './blog.frontmatter';
import type { PostContent, PostSource } from './blog.types';

type MdxModule = { readonly default: PostContent };

const FILE = /\/([^/]+)\.([a-z]{2,3}(?:-[A-Za-z0-9]+)?)\.mdx$/;

const frontmatters = import.meta.glob<unknown>('/src/content/blog/*.mdx', {
  eager: true,
  import: 'frontmatter',
});

const loaders = import.meta.glob<MdxModule>('/src/content/blog/*.mdx');

export function readSources(
  metas: Readonly<Record<string, unknown>> = frontmatters,
  modules: Readonly<Record<string, () => Promise<MdxModule>>> = loaders,
): readonly PostSource[] {
  return Object.entries(metas).map(([file, raw]) => {
    const match = FILE.exec(file);

    if (!match) {
      throw new Error(`Blog file "${file}" must be named <slug>.<locale>.mdx`);
    }

    const [, slug = '', locale = ''] = match;
    const load = modules[file];

    if (!load) throw new Error(`Blog file "${file}" has no loader`);

    return {
      ...parseFrontmatter(file, raw),
      slug,
      locale,
      load: () => load().then((module) => module.default),
    };
  });
}
