import { render } from '@solidjs/testing-library';
import { describe, expect, test } from 'vitest';

import { Container } from '@/components';

describe('Container', () => {
  test('shows its content', () => {
    const { getByText } = render(() => <Container>content</Container>);

    expect(getByText('content')).toBeInTheDocument();
  });

  test('centers its content and limits the width', () => {
    const { getByText } = render(() => <Container>content</Container>);

    expect(getByText('content')).toHaveClass('mx-auto', 'max-w-5xl');
  });

  test('keeps the class given by the caller', () => {
    const { getByText } = render(() => (
      <Container class="extra">content</Container>
    ));

    expect(getByText('content')).toHaveClass('extra', 'mx-auto');
  });
});
