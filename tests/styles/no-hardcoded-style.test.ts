import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, test } from 'vitest';

const SRC = join(process.cwd(), 'src');
const THEMES = join(SRC, 'contexts', 'theme', 'themes') + sep;

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);

    return entry.isDirectory() ? walk(path) : [path];
  });
}

const FILES = walk(SRC).filter(
  (file) => /\.tsx?$/.test(file) && !file.startsWith(THEMES),
);

const RULES = [
  ['hexadecimal color', /#[0-9a-fA-F]{3,8}\b/],
  [
    'Tailwind palette color',
    /\b(?:bg|text|border|ring|fill|stroke|from|to|via|outline|decoration|divide)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)\b/,
  ],
  ['shadow utility', /(?<![\w-])shadow(?:-[a-z0-9]+)?(?![\w-])/],
] as const;

describe('source style', () => {
  test('finds the source files to scan', () => {
    expect(FILES.length).toBeGreaterThan(20);
    expect(FILES.some((file) => file.endsWith(`${sep}toaster.tsx`))).toBe(true);
  });

  test.each(RULES)('has no %s outside the themes', (_name, pattern) => {
    const offenders = FILES.flatMap((file) => {
      const match = pattern.exec(readFileSync(file, 'utf8'));

      return match ? [`${relative(SRC, file)}: ${match[0]}`] : [];
    });

    expect(offenders).toEqual([]);
  });
});
