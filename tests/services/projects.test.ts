import { describe, expect, test } from 'vitest';

import { parseProject, readProjectSources, type ProjectRegistry } from '@/services';

const registry: ProjectRegistry = { skills: ['ts', 'react'], categories: ['web', 'iot'] };
const both = (text: string) => ({ fr: text, en: text });
const valid = {
  title: both('T'),
  summary: both('S'),
  category: 'web',
  skills: ['ts'],
  links: [{ label: both('Code'), href: 'https://github.com/x/y' }],
  period: { from: '2026-01' },
};
const file = (name: string) => `/src/content/projects/${name}`;

describe('parseProject', () => {
  test('accepts a valid project and keeps its fields', () => {
    expect(parseProject('a.project.tsx', valid, registry)).toMatchObject(valid);
  });

  test('accepts a project without skills or links', () => {
    expect(() =>
      parseProject('a.project.tsx', { ...valid, skills: [], links: [] }, registry),
    ).not.toThrow();
  });

  test('accepts the optional fields when they are valid', () => {
    const optional = {
      ...valid,
      period: { from: '2026-01', to: '2026-03' },
      role: both('Dev'),
      featured: true,
      draft: false,
      Details: { fr: () => null, en: () => null },
    };

    expect(parseProject('a.project.tsx', optional, registry)).toMatchObject({
      period: { from: '2026-01', to: '2026-03' },
      role: both('Dev'),
      featured: true,
      draft: false,
    });
  });

  test.each([
    [undefined, /default export/],
    [{ ...valid, title: { fr: 'T' } }, /"title".*en/],
    [{ ...valid, summary: { fr: '', en: 'S' } }, /"summary".*fr/],
    [{ ...valid, category: 'nope' }, /"category"/],
    [{ ...valid, skills: ['nope'] }, /unknown skill "nope"/],
    [{ ...valid, skills: 'ts' }, /"skills"/],
    [{ ...valid, links: [{ label: both('x'), href: 'ftp://x' }] }, /"links\[0\]\.href"/],
    [{ ...valid, links: [{ label: { fr: 'x' }, href: 'https://x.dev' }] }, /"links\[0\]\.label"/],
    [{ ...valid, links: [{ label: { fr: 'x', en: '' }, href: 'https://x.dev' }] }, /"links\[0\]\.label".*en/],
    [{ ...valid, period: { from: '2026-13' } }, /"period\.from"/],
    [{ ...valid, period: { from: '2026-05', to: '2026-04' } }, /"period\.to"/],
    [{ ...valid, role: { fr: 'x' } }, /"role"/],
    [{ ...valid, role: { fr: 'x', en: '' } }, /"role".*en/],
    [{ ...valid, featured: 'yes' }, /"featured"/],
    [{ ...valid, draft: 1 }, /"draft"/],
    [{ ...valid, Details: { fr: () => null } }, /"Details"/],
  ])('rejects case %#', (raw, message) => {
    expect(() => parseProject('a.project.tsx', raw, registry)).toThrow(message);
  });

  test('names the faulty file', () => {
    expect(() => parseProject('bad.project.tsx', {}, registry)).toThrow(/bad\.project\.tsx/);
  });
});

describe('readProjectSources', () => {
  const module = (value: unknown) => ({ default: value });

  test('derives the slug from the file name', () => {
    const [project] = readProjectSources({ [file('my-app.project.tsx')]: module(valid) }, registry);
    expect(project?.slug).toBe('my-app');
  });

  test.each(['My App.project.tsx', 'app.tsx', '-x-.project.tsx'])(
    'rejects the file name %s',
    (name) => {
      expect(() => readProjectSources({ [file(name)]: module(valid) }, registry)).toThrow(
        /must be named/,
      );
    },
  );

  test('rejects two files with the same slug', () => {
    expect(() =>
      readProjectSources(
        { '/a/x.project.tsx': module(valid), '/b/x.project.tsx': module(valid) },
        registry,
      ),
    ).toThrow(/Duplicate project slug "x"/);
  });

  test('names the faulty file when a module has no default export', () => {
    expect(() =>
      readProjectSources({ [file('bad.project.tsx')]: {} as never }, registry),
    ).toThrow(/bad\.project\.tsx/);
  });
});
