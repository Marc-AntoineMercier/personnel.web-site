import { render } from '@solidjs/testing-library';
import { createMemo } from 'solid-js';
import { describe, expect, test } from 'vitest';

import { RouterLoading, RouterLoadingFallback } from '@/components';

describe('<RouterLoadingFallback />', () => {
  test('renders the loading message in a main landmark', () => {
    const { getByRole } = render(() => <RouterLoadingFallback />);
    expect(getByRole('main')).toHaveTextContent('Loading…');
  });
});

describe('<RouterLoading />', () => {
  test('renders its children', () => {
    const { getByText, queryByText } = render(() => (
      <RouterLoading>
        <p>content</p>
      </RouterLoading>
    ));
    expect(getByText('content')).toBeInTheDocument();
    expect(queryByText('Loading…')).not.toBeInTheDocument();
  });

  test('shows the fallback while a child is loading, then the content', async () => {
    let resolve!: (value: string) => void;
    const data = new Promise<string>((r) => (resolve = r));

    function AsyncChild() {
      const value = createMemo(() => data);
      return <p>{value()}</p>;
    }

    const { getByText, findByText, queryByText } = render(() => (
      <RouterLoading>
        <AsyncChild />
      </RouterLoading>
    ));

    expect(getByText('Loading…')).toBeInTheDocument();

    resolve('loaded');

    expect(await findByText('loaded')).toBeInTheDocument();
    expect(queryByText('Loading…')).not.toBeInTheDocument();
  });
});
