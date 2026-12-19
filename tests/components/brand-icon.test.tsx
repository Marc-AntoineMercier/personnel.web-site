import { render } from '@solidjs/testing-library';
import { describe, expect, test } from 'vitest';

import { BrandIcon } from '@/components';

const ICON = { path: 'M1 1h2v2z' };

function icon(size?: 'sm' | 'lg') {
  const { container } = render(() => <BrandIcon icon={ICON} size={size} />);

  return container.querySelector('svg') as SVGSVGElement;
}

describe('BrandIcon', () => {
  test('draws the path of the icon in the colour of the text', () => {
    const svg = icon();

    expect(svg.querySelector('path')).toHaveAttribute('d', ICON.path);
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
    expect(svg).toHaveAttribute('fill', 'currentColor');
  });

  test('is hidden from assistive technology', () => {
    expect(icon()).toHaveAttribute('aria-hidden', 'true');
  });

  test('is small by default and large on demand', () => {
    expect(icon()).toHaveClass('size-4', 'shrink-0');
    expect(icon('sm')).toHaveClass('size-4');
    expect(icon('lg')).toHaveClass('size-8', 'shrink-0');
    expect(icon('lg')).not.toHaveClass('size-4');
  });
});
