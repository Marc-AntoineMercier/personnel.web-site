import { render } from '@solidjs/testing-library';
import { beforeEach, describe, expect, test } from 'vitest';

import { I18nProvider } from '@/contexts';
import BlogIndex from '@/routes/blog/index';

function setup() {
  return render(() => (
    <I18nProvider>
      <BlogIndex />
    </I18nProvider>
  ));
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('<BlogIndex />', () => {
  test('lists the posts in the current language with a link to each', () => {
    window.localStorage.setItem('locale', 'fr');
    const { getByRole } = setup();
    const link = getByRole('link', { name: /Bonjour le monde/ });

    expect(link).toHaveAttribute('href', '/blog/hello-world');
    expect(link).toHaveTextContent('18 décembre 2026');
    expect(link).toHaveTextContent('Premier article du blog');
    expect(getByRole('heading', { level: 1 })).toHaveTextContent('Blog');
  });

  test('links back to the home page', () => {
    window.localStorage.setItem('locale', 'en');
    const { getByRole } = setup();

    expect(getByRole('link', { name: /Home/ })).toHaveAttribute('href', '/');
  });

  test('follows the language of the site', () => {
    window.localStorage.setItem('locale', 'en');
    const { getByRole } = setup();

    expect(getByRole('link', { name: /Hello world/ })).toBeInTheDocument();
  });
});
