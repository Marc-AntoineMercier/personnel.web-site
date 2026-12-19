import { dynamic } from '@solidjs/web';
import type { Component } from 'solid-js';
import { Callout } from './callout';
import { DownloadLink } from './download-link';
import { LanguageSelect } from './language-select';
import { ThemeSelect } from './theme-select';

const TAGS = [
  'a',
  'blockquote',
  'br',
  'code',
  'del',
  'div',
  'em',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'hr',
  'img',
  'input',
  'li',
  'ol',
  'p',
  'pre',
  'section',
  'span',
  'strong',
  'sup',
  'table',
  'tbody',
  'td',
  'th',
  'thead',
  'tr',
  'ul',
] as const;

export type MdxComponents = Readonly<Record<string, Component<any>>>;

export const POST_COMPONENTS: MdxComponents = {
  Callout,
  DownloadLink,
  LanguageSelect,
  ThemeSelect,
};

export const mdxComponents: MdxComponents = {
  ...Object.fromEntries(TAGS.map((tag) => [tag, dynamic(() => tag)])),
  ...POST_COMPONENTS,
};
