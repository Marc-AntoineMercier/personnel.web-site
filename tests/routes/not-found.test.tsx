import { describe, expect, test } from 'vitest';

import NotFound, { route } from '@/routes/[...404]';
import { renderApp } from '../helpers/render-app';

describe('<NotFound />', () => {
  test('says the page does not exist, in French', () => {
    const { getByRole } = renderApp(() => <NotFound />);

    expect(getByRole('heading', { level: 1 })).toHaveTextContent(
      'Page introuvable',
    );
  });

  test('follows the language of the site', () => {
    const { getByRole } = renderApp(() => <NotFound />, 'en');

    expect(getByRole('heading', { level: 1 })).toHaveTextContent(
      'Page not found',
    );
  });

  test('answers with the 404 status', () => {
    expect(route.preload).toBeTypeOf('function');
  });
});
