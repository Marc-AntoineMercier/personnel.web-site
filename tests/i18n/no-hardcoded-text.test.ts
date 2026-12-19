import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative, sep } from 'node:path';
import { describe, expect, test } from 'vitest';

const { parseSync } = createRequire(import.meta.url)(
  'oxc-parser',
) as typeof import('oxc-parser');

type AstNode = { type: string; start: number; [key: string]: unknown };

const SRC = join(process.cwd(), 'src');

const OUT_OF_SCOPE = [
  join(SRC, 'content') + sep,
  join(SRC, 'routes', 'styleguide.tsx'),
];

const TEXT_ATTRIBUTES = new Set([
  'aria-label',
  'aria-description',
  'aria-placeholder',
  'aria-roledescription',
  'title',
  'caption',
  'kicker',
  'label',
  'message',
  'placeholder',
  'alt',
]);

const TOAST_METHODS = new Set(['success', 'error', 'info', 'warning']);

const LETTERS = /\p{L}{2,}/u;

function isNode(value: unknown): value is AstNode {
  return typeof value === 'object' && value !== null && 'type' in value;
}

function staticText(node: unknown): string | undefined {
  if (!isNode(node)) return undefined;

  if (node.type === 'Literal' && typeof node.value === 'string') {
    return node.value;
  }

  if (node.type === 'TemplateLiteral') {
    const quasis = node.quasis as { value: { cooked: string } }[];

    return quasis.map((quasi) => quasi.value.cooked).join('');
  }

  return undefined;
}

function attributeName(node: AstNode): string {
  const name = node.name as { type: string; name: string };

  return name.type === 'JSXIdentifier' ? name.name : '';
}

function calledMethod(node: AstNode): string {
  const callee = node.callee as AstNode;
  const property = callee.property as AstNode | undefined;

  return callee.type === 'MemberExpression' && property?.type === 'Identifier'
    ? (property.name as string)
    : '';
}

export function findHardcodedText(code: string, file = 'file.tsx'): string[] {
  const { program } = parseSync(file, code, { lang: 'tsx' });
  const found: string[] = [];

  const report = (node: AstNode, text: string) => {
    const line = code.slice(0, node.start).split('\n').length;

    found.push(`${line}: ${text.trim()}`);
  };

  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }

    if (!isNode(value)) return;

    if (value.type === 'JSXText') {
      const text = value.value as string;

      if (LETTERS.test(text)) report(value, text);
    }

    if (value.type === 'JSXAttribute' && TEXT_ATTRIBUTES.has(attributeName(value))) {
      const attribute = value.value as AstNode | null;
      const text = staticText(
        attribute?.type === 'JSXExpressionContainer'
          ? attribute.expression
          : attribute,
      );

      if (text !== undefined && LETTERS.test(text)) report(value, text);
    }

    if (value.type === 'CallExpression' && TOAST_METHODS.has(calledMethod(value))) {
      const [first] = value.arguments as unknown[];
      const text = staticText(first);

      if (text !== undefined && LETTERS.test(text) && isNode(first)) {
        report(first, text);
      }
    }

    for (const key of Object.keys(value)) visit(value[key]);
  };

  visit(program);

  return found;
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);

    return entry.isDirectory() ? walk(path) : [path];
  });
}

const FILES = walk(SRC).filter(
  (file) =>
    file.endsWith('.tsx') &&
    !OUT_OF_SCOPE.some((scope) => file.startsWith(scope) || file === scope),
);

describe('findHardcodedText', () => {
  test('reports text written in JSX', () => {
    expect(findHardcodedText('const a = <p>Hello</p>;')).toEqual(['1: Hello']);
  });

  test('reports text next to an expression', () => {
    expect(findHardcodedText('const a = <p>Hello {name}</p>;')).toEqual([
      '1: Hello',
    ]);
  });

  test('reports a literal in an attribute that people read or hear', () => {
    expect(findHardcodedText('const a = <button aria-label="Close" />;')).toEqual([
      '1: Close',
    ]);
    expect(findHardcodedText("const a = <img alt={'Logo'} />;")).toEqual([
      '1: Logo',
    ]);
    expect(findHardcodedText('const a = <Chip title={`Voir ${n}`} />;')).toEqual([
      '1: Voir',
    ]);
  });

  test('reports a literal given to a toast', () => {
    expect(findHardcodedText("toast.success('Saved');")).toEqual(['1: Saved']);
  });

  test('accepts text that comes from the dictionary', () => {
    const code = `
      const a = (
        <p aria-label={i18n.t('a.b')} title={props.title}>
          {i18n.t('a.c')}{' '}
          <span class="sr-only">, {i18n.t('a.d')}</span>
        </p>
      );
      toast.success(i18n.t('a.e'));
      function f<V extends string>(props: Props<V>) {}
    `;

    expect(findHardcodedText(code)).toEqual([]);
  });

  test('accepts punctuation, symbols and attributes that are not text', () => {
    const code = `
      const a = <a href="/projects" class="rounded-full" role="status" aria-live="polite">–</a>;
    `;

    expect(findHardcodedText(code)).toEqual([]);
  });
});

describe('visible text of the site', () => {
  test('finds the source files to scan', () => {
    expect(FILES.length).toBeGreaterThan(20);
    expect(FILES.some((file) => file.endsWith(`${sep}toaster.tsx`))).toBe(true);
  });

  test('comes from the dictionaries, never from the components', () => {
    const offenders = FILES.flatMap((file) =>
      findHardcodedText(readFileSync(file, 'utf8'), file).map(
        (text) => `${relative(SRC, file)}:${text}`,
      ),
    );

    expect(offenders).toEqual([]);
  });
});
