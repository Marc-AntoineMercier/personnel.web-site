import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library';
import { createSignal, flush } from 'solid-js';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { Select } from '@/components';

const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma' },
] as const;

function setup(onChange = vi.fn()) {
  const [value, setValue] = createSignal<'a' | 'b' | 'c'>('a');

  const view = render(() => (
    <Select
      label="Letter"
      value={value()}
      options={OPTIONS}
      onChange={(next, box) => {
        setValue(next);
        onChange(next, box);
      }}
    />
  ));

  return { value, onChange, ...view };
}

function open() {
  const trigger = screen.getByRole('button', { name: /Letter/ });
  fireEvent.keyDown(trigger, { key: 'Enter' });
  flush();
  return trigger;
}

afterEach(cleanup);

describe('<Select />', () => {
  test('shows the current option on the trigger', () => {
    setup();

    expect(screen.getByRole('button', { name: /Letter/ })).toHaveTextContent(
      'Alpha',
    );
  });

  test('is closed until the trigger is activated', () => {
    setup();

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    open();

    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  test('lists every option and marks the current one', () => {
    setup();
    open();

    const options = screen.getAllByRole('option');

    expect(options.map((item) => item.textContent)).toEqual([
      'Alpha',
      'Beta',
      'Gamma',
    ]);
    expect(options[0]).toHaveAttribute('aria-selected', 'true');
  });

  test('choosing an option reports its value and the trigger box', () => {
    const { value, onChange } = setup();
    open();

    fireEvent.pointerUp(screen.getByRole('option', { name: 'Beta' }), {
      pointerType: 'mouse',
    });
    flush();

    expect(value()).toBe('b');
    expect(onChange).toHaveBeenCalledWith('b', expect.anything());
    expect(screen.getByRole('button', { name: /Letter/ })).toHaveTextContent(
      'Beta',
    );
  });

  test('every option carries a cursor behavior', () => {
    setup();
    open();

    for (const item of screen.getAllByRole('option')) {
      expect(item).toHaveAttribute('data-cursor', 'frame');
    }
  });

  test('the trigger carries a cursor behavior', () => {
    setup();

    expect(screen.getByRole('button', { name: /Letter/ })).toHaveAttribute(
      'data-cursor',
      'frame',
    );
  });
});
