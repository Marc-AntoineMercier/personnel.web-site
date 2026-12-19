import { describe, expect, test } from 'vitest';

import { THEMES } from '@/contexts';
import { contrastRatio, mixColors } from '../helpers/contrast';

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

describe('mixColors', () => {
  test('returns the base color for a share of 0 and the other one for a share of 1', () => {
    expect(mixColors('#000000', '#ffffff', 0)).toBe('#000000');
    expect(mixColors('#000000', '#ffffff', 1)).toBe('#ffffff');
  });

  test('mixes the channels halfway', () => {
    expect(mixColors('#000000', '#ffffff', 0.5)).toBe('#808080');
  });

  test('refuses a value that is not a #rrggbb color', () => {
    expect(() => mixColors('red', '#ffffff', 0.5)).toThrow('#rrggbb');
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

describe('toast tint contrast', () => {
  const TINT_SHARE = 0.14;

  const cases = Object.entries(THEMES).flatMap(([id, theme]) =>
    (['success', 'danger'] as const).map((type) => ({
      id,
      type,
      ratio: contrastRatio(
        theme.colors.foreground,
        mixColors(theme.colors.surface, theme.colors[type], TINT_SHARE),
      ),
    })),
  );

  test.each(cases)(
    '$id: text on a $type toast reaches 7:1',
    ({ ratio }) => {
      expect(ratio).toBeGreaterThanOrEqual(7);
    },
  );
});
