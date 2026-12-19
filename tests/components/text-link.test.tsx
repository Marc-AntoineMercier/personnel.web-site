import { render } from '@solidjs/testing-library';
import { describe, expect, test } from 'vitest';

import { TextLink } from '@/components';

describe('TextLink', () => {
  test('is a link to its href with the underline cursor', () => {
    const { getByRole } = render(() => (
      <TextLink href="/blog">Blog</TextLink>
    ));
    const link = getByRole('link', { name: 'Blog' });

    expect(link).toHaveAttribute('href', '/blog');
    expect(link).toHaveAttribute('data-cursor', 'underline');
  });

  test('opens in the same tab by default', () => {
    const { getByRole } = render(() => (
      <TextLink href="/blog">Blog</TextLink>
    ));
    const link = getByRole('link');

    expect(link).not.toHaveAttribute('target');
    expect(link).not.toHaveAttribute('rel');
  });

  test('opens an external link in a new tab without leaking the opener', () => {
    const { getByRole } = render(() => (
      <TextLink href="https://github.com" external>
        GitHub
      </TextLink>
    ));
    const link = getByRole('link');

    expect(link).toHaveAttribute('target', '_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
    expect(link.getAttribute('rel')).toContain('noreferrer');
  });

  test('asks the browser to download the file under the given name', () => {
    const { getByRole } = render(() => (
      <TextLink href="/cv.pdf" download="cv.pdf">
        CV
      </TextLink>
    ));

    expect(getByRole('link')).toHaveAttribute('download', 'cv.pdf');
  });

  test('keeps the class given by the caller', () => {
    const { getByRole } = render(() => (
      <TextLink href="/x" class="extra">
        x
      </TextLink>
    ));

    expect(getByRole('link')).toHaveClass('extra', 'underline');
  });
});
