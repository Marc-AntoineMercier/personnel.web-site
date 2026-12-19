import { render } from '@solidjs/testing-library';
import { describe, expect, test } from 'vitest';

import { Chip, type ChipVariant } from '@/components';

const VARIANTS: readonly ChipVariant[] = [
  'core',
  'practiced',
  'learning',
  'neutral',
];

function chip(variant?: ChipVariant) {
  const { container } = render(() => <Chip variant={variant}>label</Chip>);

  return container.firstElementChild as HTMLElement;
}

describe('Chip', () => {
  test('shows the logo before the text, hidden from assistive technology', () => {
    const { container } = render(() => (
      <Chip icon={{ path: 'M0 0h1' }}>label</Chip>
    ));
    const element = container.firstElementChild as HTMLElement;
    const svg = element.querySelector('svg') as SVGSVGElement;

    expect(element.firstElementChild).toBe(svg);
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg.querySelector('path')).toHaveAttribute('d', 'M0 0h1');
    expect(element).toHaveTextContent('label');
  });

  test('shows no logo when it has no icon', () => {
    expect(chip().querySelector('svg')).toBeNull();
  });

  test('shows its text in a span', () => {
    const element = chip();

    expect(element.tagName).toBe('SPAN');
    expect(element).toHaveTextContent('label');
  });

  test('gives every variant its own look', () => {
    const looks = new Set(VARIANTS.map((variant) => chip(variant).className));

    expect(looks.size).toBe(VARIANTS.length);
  });

  test('fills a core skill', () => {
    expect(chip('core')).toHaveClass('bg-foreground', 'text-background');
  });

  test('outlines a practiced skill', () => {
    expect(chip('practiced')).toHaveClass('border-foreground');
    expect(chip('practiced')).not.toHaveClass('bg-foreground');
  });

  test('dashes a skill that is being learned', () => {
    expect(chip('learning')).toHaveClass('border-dashed');
  });

  test('is neutral by default', () => {
    expect(chip().className).toBe(chip('neutral').className);
  });

  test('keeps the class given by the caller', () => {
    const { container } = render(() => <Chip class="extra">label</Chip>);

    expect(container.firstElementChild).toHaveClass('extra', 'rounded-full');
  });
});
