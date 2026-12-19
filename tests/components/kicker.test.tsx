import { render } from '@solidjs/testing-library';
import { describe, expect, test } from 'vitest';

import { Kicker } from '@/components';

describe('Kicker', () => {
  test('shows its text', () => {
    const { getByText } = render(() => <Kicker>À propos</Kicker>);

    expect(getByText('À propos')).toBeInTheDocument();
  });

  test('shows the number in the accent color before the text', () => {
    const { container, getByText } = render(() => (
      <Kicker number="01">À propos</Kicker>
    ));

    const number = getByText('01');

    expect(number).toHaveClass('text-accent');
    expect(container.querySelector('p')?.firstElementChild).toBe(number);
  });

  test('shows no number when none is given', () => {
    const { container } = render(() => <Kicker>À propos</Kicker>);

    expect(container.querySelector('.text-accent')).toBeNull();
  });

  test('keeps the class given by the caller', () => {
    const { container } = render(() => <Kicker class="extra">À propos</Kicker>);

    expect(container.querySelector('p')).toHaveClass('extra', 'uppercase');
  });
});
