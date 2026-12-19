import { render } from '@solidjs/testing-library';
import { describe, expect, test } from 'vitest';

import { Callout, POST_COMPONENTS, mdxComponents } from '@/components';

describe('Callout', () => {
  test('shows its title and content', () => {
    const { getByText, getByRole } = render(() => (
      <Callout title="Note">content</Callout>
    ));

    expect(getByText('Note')).toBeInTheDocument();
    expect(getByRole('complementary')).toHaveTextContent('content');
  });

  test('works without a title', () => {
    const { container } = render(() => <Callout>content</Callout>);

    expect(container.querySelector('p')).toBeNull();
  });
});

describe('mdxComponents', () => {
  test('provides a component for the html tags MDX produces', () => {
    for (const tag of ['h1', 'p', 'pre', 'code', 'span', 'a', 'ul', 'li']) {
      expect(mdxComponents[tag]).toBeTypeOf('function');
    }
  });

  test('includes the components usable in every post', () => {
    for (const name of Object.keys(POST_COMPONENTS)) {
      expect(mdxComponents[name]).toBe(POST_COMPONENTS[name]);
    }
  });

  test('renders a tag with its props', () => {
    const Heading = mdxComponents.h2!;
    const { getByRole } = render(() => <Heading class="x">Title</Heading>);

    expect(getByRole('heading', { level: 2 })).toHaveClass('x');
  });
});
