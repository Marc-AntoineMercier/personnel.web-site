import { createMemo } from 'solid-js';
import { describe, expect, test } from 'vitest';

import { RouterLoading, RouterLoadingFallback } from '@/components';
import { renderApp } from '../helpers/render-app';

describe('<RouterLoadingFallback />', () => {
  test('renders the loading message as a status', () => {
    const { getByRole } = renderApp(() => <RouterLoadingFallback />);
    expect(getByRole('status')).toHaveTextContent('Chargement…');
  });

  test('follows the language of the site', () => {
    const { getByRole } = renderApp(() => <RouterLoadingFallback />, 'en');
    expect(getByRole('status')).toHaveTextContent('Loading…');
  });
});

describe('<RouterLoading />', () => {
  test('renders its children', () => {
    const { getByText, queryByText } = renderApp(() => (
      <RouterLoading>
        <p>content</p>
      </RouterLoading>
    ));
    expect(getByText('content')).toBeInTheDocument();
    expect(queryByText('Chargement…')).not.toBeInTheDocument();
  });

  test('shows the fallback while a child is loading, then the content', async () => {
    let resolve!: (value: string) => void;
    const data = new Promise<string>((r) => (resolve = r));

    function AsyncChild() {
      const value = createMemo(() => data);
      return <p>{value()}</p>;
    }

    const { getByText, findByText, queryByText } = renderApp(() => (
      <RouterLoading>
        <AsyncChild />
      </RouterLoading>
    ));

    expect(getByText('Chargement…')).toBeInTheDocument();

    resolve('loaded');

    expect(await findByText('loaded')).toBeInTheDocument();
    expect(queryByText('Chargement…')).not.toBeInTheDocument();
  });
});
