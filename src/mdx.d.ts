declare module '*.mdx' {
  import type { Component } from 'solid-js';
  import type { MdxComponents } from '@/components/mdx-components';

  export const frontmatter: Readonly<Record<string, unknown>>;

  const content: Component<{ components?: MdxComponents }>;

  export default content;
}
