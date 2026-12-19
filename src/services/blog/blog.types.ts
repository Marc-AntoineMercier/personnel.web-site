import type { Component } from 'solid-js';
import type { MdxComponents } from '@/components/mdx-components';

export type PostContent = Component<{ components?: MdxComponents }>;

export type PostFrontmatter = {
  readonly title: string;
  readonly date: string;
  readonly description: string;
  readonly tags: readonly string[];
  readonly draft: boolean;
};

export type PostSource = PostFrontmatter & {
  readonly slug: string;
  readonly locale: string;
  readonly load: () => Promise<PostContent>;
};

export type Post = PostSource & {
  readonly translated: boolean;
};

export type PostSelection = {
  readonly includeDrafts?: boolean;
  readonly fallbackLocale?: string;
};
