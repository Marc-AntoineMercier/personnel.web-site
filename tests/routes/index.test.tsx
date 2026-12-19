import { describe, expect, test } from 'vitest';

import { PROFILE } from '@/content/profile';
import Home from '@/routes/index';

import { renderApp } from '../helpers/render-app';

describe('<Home />', () => {
  test('has one level one heading, the name of the person', () => {
    const { getAllByRole } = renderApp(() => <Home />, 'en');
    const headings = getAllByRole('heading', { level: 1 });

    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(PROFILE.name);
  });

  test('has the four sections the navigation points at', () => {
    const { container } = renderApp(() => <Home />);

    for (const id of ['projects', 'skills', 'about', 'contact']) {
      expect(container.querySelector(`section#${id}`)).not.toBeNull();
    }
  });

  test('names each section by its heading', () => {
    const { getAllByRole } = renderApp(() => <Home />, 'en');

    expect(
      getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(['Projects', 'Skills', 'About', 'Contact']);
  });
});
