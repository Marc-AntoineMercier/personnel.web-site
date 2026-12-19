import { render } from '@solidjs/testing-library';
import { describe, expect, test } from 'vitest';

import { SectionHeading } from '@/components';

describe('SectionHeading', () => {
  test('shows its title as a second-level heading in the heading font', () => {
    const { getByRole } = render(() => (
      <SectionHeading kicker="Compétences" title="Ce que je sais faire" />
    ));

    expect(
      getByRole('heading', { level: 2, name: 'Ce que je sais faire' }),
    ).toHaveClass('font-heading');
  });

  test('shows the kicker and its number before the title', () => {
    const { container, getByText } = render(() => (
      <SectionHeading number="02" kicker="Compétences" title="Ce que je sais faire" />
    ));

    expect(getByText('Compétences')).toBeInTheDocument();
    expect(getByText('02')).toHaveClass('text-accent');

    const header = container.querySelector('header');
    expect(header?.firstElementChild?.tagName).toBe('P');
    expect(header?.lastElementChild?.tagName).toBe('H2');
  });

  test('keeps the class given by the caller', () => {
    const { container } = render(() => (
      <SectionHeading class="extra" kicker="k" title="t" />
    ));

    expect(container.querySelector('header')).toHaveClass('extra');
  });
});
