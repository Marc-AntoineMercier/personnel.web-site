import { describe, expect, test } from 'vitest';

import { THEMES } from '@/contexts';
import { contrastRatio } from '../helpers/contrast';

const PAIRS = [
  ['foreground', 'background', 7],
  ['foreground', 'surface', 7],
  ['muted', 'background', 4.5],
  ['muted', 'surface', 4.5],
  ['accent', 'background', 4.5],
  ['accent', 'surface', 4.5],
  ['success', 'surface', 4.5],
  ['danger', 'surface', 4.5],
] as const;

describe('contrastRatio', () => {
  test('is 21 between black and white', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 2);
  });

  test('is 1 between identical colors', () => {
    expect(contrastRatio('#b0401d', '#b0401d')).toBe(1);
  });

  test('does not depend on the order of the colors', () => {
    expect(contrastRatio('#1f1a14', '#f5efe4')).toBe(
      contrastRatio('#f5efe4', '#1f1a14'),
    );
  });

  test('refuses a value that is not a #rrggbb color', () => {
    expect(() => contrastRatio('red', '#ffffff')).toThrow('#rrggbb');
    expect(() => contrastRatio('#fff', '#ffffff')).toThrow('#rrggbb');
  });
});

describe('theme contrast', () => {
  const cases = Object.entries(THEMES).flatMap(([id, theme]) =>
    PAIRS.map(([foreground, background, minimum]) => ({
      id,
      foreground,
      background,
      minimum,
      ratio: contrastRatio(theme.colors[foreground], theme.colors[background]),
    })),
  );

  test.each(cases)(
    '$id: $foreground on $background reaches $minimum:1',
    ({ ratio, minimum }) => {
      expect(ratio).toBeGreaterThanOrEqual(minimum);
    },
  );
});
