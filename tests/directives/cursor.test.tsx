import { render } from '@solidjs/testing-library';
import { createSignal, flush } from 'solid-js';
import { describe, expect, test } from 'vitest';

import type { CursorSpec } from '@/contexts';
import { cursor } from '@/directives';

describe('cursor directive', () => {
  test('marks the element with a behavior name', () => {
    const { getByText } = render(() => <a ref={cursor({ behavior: 'frame' })}>go</a>);

    expect(getByText('go')).toHaveAttribute('data-cursor', 'frame');
    expect(getByText('go')).not.toHaveAttribute('data-cursor-options');
  });

  test('accepts options next to the behavior', () => {
    const { getByText } = render(() => (
      <div ref={cursor({ behavior: 'frame', padding: 12, radius: 4 })}>card</div>
    ));

    expect(getByText('card')).toHaveAttribute('data-cursor', 'frame');
    expect(getByText('card')).toHaveAttribute(
      'data-cursor-options',
      '{"padding":12,"radius":4}',
    );
  });

  test('follows a reactive source', () => {
    const [spec, setSpec] = createSignal<CursorSpec>({
      behavior: 'underline',
      thickness: 6,
    });
    const { getByText } = render(() => <p ref={cursor(() => spec())}>text</p>);
    expect(getByText('text')).toHaveAttribute('data-cursor-options', '{"thickness":6}');

    setSpec({ behavior: 'underline', thickness: 2 });
    flush();
    expect(getByText('text')).toHaveAttribute('data-cursor-options', '{"thickness":2}');

    setSpec({ behavior: 'underline' });
    flush();
    expect(getByText('text')).not.toHaveAttribute('data-cursor-options');
  });

  test('can be combined with other refs', () => {
    let element: HTMLElement | undefined;
    const { getByText } = render(() => (
      <button ref={[(el: HTMLElement) => (element = el), cursor({ behavior: 'frame' })]}>ok</button>
    ));

    expect(element).toBe(getByText('ok'));
    expect(getByText('ok')).toHaveAttribute('data-cursor', 'frame');
  });
});
