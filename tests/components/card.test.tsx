import { render } from '@solidjs/testing-library';
import { describe, expect, test } from 'vitest';

import { Card } from '@/components';

describe('Card', () => {
  test('is a plain block without an href', () => {
    const { container, getByText } = render(() => <Card>contenu</Card>);
    const element = container.firstElementChild as HTMLElement;

    expect(element.tagName).toBe('DIV');
    expect(element).not.toHaveAttribute('data-cursor');
    expect(getByText('contenu')).toBeInTheDocument();
  });

  test('is a link with the frame cursor when it has an href', () => {
    const { getByRole } = render(() => <Card href="/projets/x">contenu</Card>);
    const link = getByRole('link');

    expect(link).toHaveAttribute('href', '/projets/x');
    expect(link).toHaveAttribute('data-cursor', 'frame');
    expect(link).toHaveTextContent('contenu');
  });

  test('has the surface, the border and the accent rule on its left side', () => {
    const { container } = render(() => <Card>contenu</Card>);

    expect(container.firstElementChild).toHaveClass(
      'bg-surface',
      'border',
      'before:bg-accent',
    );
  });

  test('keeps the class given by the caller', () => {
    const { container } = render(() => <Card class="extra">contenu</Card>);

    expect(container.firstElementChild).toHaveClass('extra', 'bg-surface');
  });
});
