import { render } from '@solidjs/testing-library';
import { describe, expect, test } from 'vitest';

import { BrandIcon } from '@/components';

const ICON = '/logos/example.svg';

function icon(size?: 'sm' | 'lg') {
  const { container } = render(() => <BrandIcon icon={ICON} size={size} />);

  return container.querySelector('img') as HTMLImageElement;
}

describe('BrandIcon', () => {
  test('shows the image at the given address', () => {
    expect(icon()).toHaveAttribute('src', ICON);
  });

  test('is hidden from assistive technology', () => {
    expect(icon()).toHaveAttribute('alt', '');
    expect(icon()).toHaveAttribute('aria-hidden', 'true');
  });

  test('fits a logo of any proportion inside its square', () => {
    expect(icon()).toHaveClass('object-contain', 'shrink-0');
  });

  test('is small by default and large on demand', () => {
    expect(icon()).toHaveClass('size-4.5');
    expect(icon('sm')).toHaveClass('size-4.5');
    expect(icon('lg')).toHaveClass('size-8');
    expect(icon('lg')).not.toHaveClass('size-4.5');
  });
});
