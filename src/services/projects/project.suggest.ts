import { tokenize } from '@/services/search';

import type { FacetOption, ProjectFacets } from './project.facets';
import { SEARCH_KEYS, normalizeText, type SearchKey } from './project.search';

export type Suggestion = {
  readonly token: string;
  readonly key: SearchKey;
  readonly label: string;
  readonly value?: string;
  readonly count?: number;
};

export type SuggestionResult = {
  readonly start: number;
  readonly end: number;
  readonly items: readonly Suggestion[];
};

const LIMIT = 8;

const FACET_OF: Readonly<Record<SearchKey, keyof ProjectFacets>> = {
  category: 'categories',
  skill: 'skills',
  level: 'levels',
  is: 'statuses',
  year: 'years',
};

function matches(option: FacetOption, typed: string): boolean {
  if (typed === '') return true;

  return [option.id, option.label, option.label.replace(/\s+/g, '-')].some(
    (candidate) => normalizeText(candidate).startsWith(typed),
  );
}

function keySuggestions(negation: string, typed: string): readonly Suggestion[] {
  if (typed === '' && negation === '') return [];

  return SEARCH_KEYS.filter((key) => key.startsWith(typed)).map((key) => ({
    token: `${negation}${key}:`,
    key,
    label: `${key}:`,
  }));
}

function valueSuggestions(
  negation: string,
  key: SearchKey,
  rest: string,
  facets: ProjectFacets,
): readonly Suggestion[] {
  const comma = rest.lastIndexOf(',');
  const done = comma === -1 ? [] : rest.slice(0, comma).split(',');
  const kept = comma === -1 ? '' : `${rest.slice(0, comma)},`;
  const typed = normalizeText(rest.slice(comma + 1));
  const taken = done.map(normalizeText);

  return facets[FACET_OF[key]]
    .filter(
      (option) =>
        !taken.includes(normalizeText(option.id)) && matches(option, typed),
    )
    .map((option) => ({
      token: `${negation}${key}:${kept}${option.id}`,
      key,
      value: option.id,
      label: option.label,
      count: option.count,
    }));
}

export function suggestTokens(
  input: string,
  caret: number,
  facets: ProjectFacets,
): SuggestionResult {
  const token = tokenize(input).find(
    (item) => item.start <= caret && caret <= item.end,
  );

  if (token === undefined || caret !== token.end) {
    return { start: caret, end: caret, items: [] };
  }

  const before = token.text;
  const negation = before.startsWith('-') ? '-' : '';
  const body = before.slice(negation.length);
  const colon = body.indexOf(':');
  const key = body.slice(0, colon).toLowerCase();

  const items =
    colon === -1
      ? keySuggestions(negation, body.toLowerCase())
      : SEARCH_KEYS.includes(key as SearchKey)
        ? valueSuggestions(negation, key as SearchKey, body.slice(colon + 1), facets)
        : [];

  return {
    start: token.start,
    end: token.end,
    items: items.filter((item) => item.token !== token.text).slice(0, LIMIT),
  };
}
