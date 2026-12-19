import {
  DEFAULT_THEME,
  SYSTEM_THEMES,
  THEME_STORAGE_KEY,
} from './theme.config';
import { DARK_SCHEME_QUERY } from './strategies/system.strategy';
import { THEMES } from './themes';
import type { ThemeDefinition } from './themes';
import type { ThemeName } from './theme.types';

export const THEME_VARIABLE_PREFIX = '--theme-';

function kebab(value: string) {
  return value.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

function themeBlock(id: string, theme: ThemeDefinition) {
  const colors = Object.entries(theme.colors).map(
    ([key, value]) => `${THEME_VARIABLE_PREFIX}${kebab(key)}:${value}`,
  );
  const fonts = Object.entries(theme.fonts).map(
    ([key, value]) => `${THEME_VARIABLE_PREFIX}font-${kebab(key)}:${value}`,
  );
  const variables = [...colors, ...fonts].join(';');

  const selector = `html[data-theme="${id}"]`;
  const code = `${selector} .shiki,${selector} .shiki span{color:var(--shiki-${theme.scheme})}`;

  return `${selector}{color-scheme:${theme.scheme};${variables}}
${code}`;
}

export function themeCss(
  themes: Readonly<Record<string, ThemeDefinition>> = THEMES,
) {
  return Object.entries(themes)
    .map(([id, theme]) => themeBlock(id, theme))
    .join('\n');
}

export type ThemeBootOptions = {
  readonly storageKey?: string;
  readonly fallback?: ThemeName;
  readonly system?: { readonly light: ThemeName; readonly dark: ThemeName };
  readonly themes?: readonly string[];
};

export function themeBootScript(options: ThemeBootOptions = {}) {
  const config = {
    key: options.storageKey ?? THEME_STORAGE_KEY,
    fallback: options.fallback ?? DEFAULT_THEME,
    system: options.system ?? SYSTEM_THEMES,
    themes: options.themes ?? Object.keys(THEMES),
    query: DARK_SCHEME_QUERY,
  };

  return `(function(c){var d=document.documentElement,t;try{t=localStorage.getItem(c.key)}catch(e){}if(!c.themes.includes(t)){try{t=matchMedia(c.query).matches?c.system.dark:c.system.light}catch(e){t=c.fallback}}d.setAttribute("data-theme",c.themes.includes(t)?t:c.fallback)})(${JSON.stringify(config)})`;
}
