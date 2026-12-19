export type QueryToken = {
  readonly text: string;
  readonly start: number;
  readonly end: number;
};

export type QueryFilter = {
  readonly key: string;
  readonly values: readonly string[];
  readonly negated: boolean;
};

export type ParsedQuery = {
  readonly terms: readonly string[];
  readonly filters: readonly QueryFilter[];
};

export type ToggleMode = 'add' | 'merge' | 'replace';

type Qualifier = {
  readonly key: string;
  readonly value: string;
  readonly negated: boolean;
};

const WHITESPACE = /\s/;

function unquote(text: string): string {
  return text.replace(/^"/, '').replace(/"$/, '');
}

function quoteIfNeeded(value: string): string {
  return WHITESPACE.test(value) ? `"${value}"` : value;
}

function splitValues(value: string): readonly string[] {
  return unquote(value)
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '');
}

function readQualifier(text: string): Qualifier | undefined {
  const negated = text.startsWith('-');
  const body = negated ? text.slice(1) : text;
  const colon = body.indexOf(':');

  if (colon <= 0) return undefined;

  return {
    key: body.slice(0, colon).toLowerCase(),
    value: body.slice(colon + 1),
    negated,
  };
}

export function tokenize(input: string): readonly QueryToken[] {
  const tokens: QueryToken[] = [];
  let start = -1;
  let quoted = false;

  for (let index = 0; index <= input.length; index += 1) {
    const char = input[index];
    const boundary = char === undefined || (!quoted && WHITESPACE.test(char));

    if (boundary) {
      if (start !== -1) {
        tokens.push({ text: input.slice(start, index), start, end: index });
        start = -1;
      }
      continue;
    }

    if (start === -1) start = index;
    if (char === '"') quoted = !quoted;
  }

  return tokens;
}

export function parseQuery(
  input: string,
  keys: readonly string[],
): ParsedQuery {
  const terms: string[] = [];
  const filters: QueryFilter[] = [];

  for (const token of tokenize(input)) {
    const qualifier = readQualifier(token.text);

    if (qualifier === undefined || !keys.includes(qualifier.key)) {
      terms.push(unquote(token.text));
      continue;
    }

    const values = splitValues(qualifier.value);

    if (values.length > 0) {
      filters.push({
        key: qualifier.key,
        values,
        negated: qualifier.negated,
      });
    }
  }

  return { terms, filters };
}

function positiveTokens(
  tokens: readonly QueryToken[],
  key: string,
): readonly (QueryToken & { readonly values: readonly string[] })[] {
  return tokens.flatMap((token) => {
    const qualifier = readQualifier(token.text);

    return qualifier !== undefined &&
      !qualifier.negated &&
      qualifier.key === key
      ? [{ ...token, values: splitValues(qualifier.value) }]
      : [];
  });
}

function sameValue(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

export function hasFilter(input: string, key: string, value: string): boolean {
  return positiveTokens(tokenize(input), key).some((token) =>
    token.values.some((item) => sameValue(item, value)),
  );
}

function join(texts: readonly string[]): string {
  return texts.join(' ');
}

export function removeToken(input: string, token: QueryToken): string {
  return join(
    tokenize(input)
      .filter((item) => item.start !== token.start)
      .map((item) => item.text),
  );
}

export function toggleFilter(
  input: string,
  key: string,
  value: string,
  mode: ToggleMode,
): string {
  const tokens = tokenize(input);
  const texts = tokens.map((token) => token.text);
  const matching = positiveTokens(tokens, key);
  const created = `${key}:${quoteIfNeeded(value)}`;

  if (mode === 'merge') {
    const first = matching[0];

    if (first === undefined) return join([...texts, created]);

    const present = first.values.some((item) => sameValue(item, value));
    const values = present
      ? first.values.filter((item) => !sameValue(item, value))
      : [...first.values, value];
    const next =
      values.length === 0
        ? []
        : [`${key}:${values.map(quoteIfNeeded).join(',')}`];

    return join(
      tokens.flatMap((token) => (token.start === first.start ? next : [token.text])),
    );
  }

  const exact = matching.find(
    (token) =>
      token.values.length === 1 && sameValue(token.values[0] as string, value),
  );

  if (mode === 'add') {
    return exact === undefined
      ? join([...texts, created])
      : removeToken(input, exact);
  }

  const kept = tokens
    .filter((token) => !matching.some((item) => item.start === token.start))
    .map((token) => token.text);

  return exact !== undefined && matching.length === 1
    ? join(kept)
    : join([...kept, created]);
}
