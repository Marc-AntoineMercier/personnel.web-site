import { fireEvent, render } from '@solidjs/testing-library';
import { describe, expect, test, vi } from 'vitest';

import { Button } from '@/components';

describe('Button', () => {
  test('is a button of type button when it has no href', () => {
    const { getByRole } = render(() => <Button>Me contacter</Button>);
    const button = getByRole('button', { name: 'Me contacter' });

    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
  });

  test('passes the submit type to the button', () => {
    const { getByRole } = render(() => <Button type="submit">Envoyer</Button>);

    expect(getByRole('button')).toHaveAttribute('type', 'submit');
  });

  test('can be disabled', () => {
    const { getByRole } = render(() => <Button disabled>Envoyer</Button>);

    expect(getByRole('button')).toBeDisabled();
  });

  test('calls onClick when it is clicked', () => {
    const onClick = vi.fn();
    const { getByRole } = render(() => <Button onClick={onClick}>Go</Button>);

    fireEvent.click(getByRole('button'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('is a link when it has an href', () => {
    const { getByRole, queryByRole } = render(() => (
      <Button href="/contact">Contact</Button>
    ));
    const link = getByRole('link', { name: 'Contact' });

    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/contact');
    expect(queryByRole('button')).toBeNull();
  });

  test('passes download to the link', () => {
    const { getByRole } = render(() => (
      <Button href="/files/cv.pdf" download="cv.pdf">
        CV
      </Button>
    ));

    expect(getByRole('link')).toHaveAttribute('download', 'cv.pdf');
  });

  test('uses the frame cursor as a button and as a link', () => {
    const button = render(() => <Button>Bouton</Button>);
    const link = render(() => <Button href="/x">Lien</Button>);

    expect(button.getByRole('button')).toHaveAttribute('data-cursor', 'frame');
    expect(link.getByRole('link')).toHaveAttribute('data-cursor', 'frame');
  });

  test('is solid by default', () => {
    const { getByRole } = render(() => <Button>Go</Button>);

    expect(getByRole('button')).toHaveClass('bg-foreground', 'text-background');
  });

  test('can be outlined, with a border and no filled background', () => {
    const { getByRole } = render(() => <Button variant="outline">Go</Button>);
    const button = getByRole('button');

    expect(button).toHaveClass('border', 'border-foreground');
    expect(button).not.toHaveClass('bg-foreground');
  });

  test('keeps the class given by the caller', () => {
    const { getByRole } = render(() => <Button class="extra">Go</Button>);

    expect(getByRole('button')).toHaveClass('extra', 'rounded-sm');
  });
});
