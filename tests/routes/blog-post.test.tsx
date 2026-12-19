import { render } from '@solidjs/testing-library';
import { Loading } from 'solid-js';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { I18nProvider, ThemeProvider } from '@/contexts';
import BlogPost from '@/routes/blog/[slug]';

const params = vi.hoisted(() => ({ slug: 'hello-world' }));

vi.mock('@solidjs/router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@solidjs/router')>()),
  useParams: () => params,
}));

function setup(slug: string) {
  params.slug = slug;

  return render(() => (
    <ThemeProvider>
      <I18nProvider>
        <Loading fallback={<p>loading</p>}>
          <BlogPost />
        </Loading>
      </I18nProvider>
    </ThemeProvider>
  ));
}

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('locale', 'en');
});

describe('<BlogPost />', () => {
  test('renders the post in the current language', async () => {
    const { findByRole, container } = setup('hello-world');

    expect(await findByRole('heading', { level: 1, name: 'Hello world' })).toBeInTheDocument();
    expect(container.querySelector('pre.shiki')).not.toBeNull();
    expect(container.querySelector('.prose h1')).not.toBeNull();
    expect(container.querySelector('time')).toHaveTextContent('December 18, 2026');
    expect(container.textContent).toContain('#mdx');
    expect(container.textContent).not.toContain('not available in your language');
  });

  test('shows the post in the other language when it exists', async () => {
    window.localStorage.setItem('locale', 'fr');
    const { findByRole } = setup('hello-world');

    expect(await findByRole('heading', { level: 1, name: 'Bonjour le monde' })).toBeInTheDocument();
  });

  test('renders components registered for the posts', async () => {
    const { findByRole, container } = setup('hello-world');
    await findByRole('heading', { level: 1, name: 'Hello world' });

    const callout = container.querySelector('aside');

    expect(callout).toHaveTextContent('Components in a post');
    expect(callout?.querySelector('code')).toHaveTextContent('POST_COMPONENTS');
  });

  test('renders components imported by the post itself', async () => {
    const { findByRole } = setup('hello-world');
    await findByRole('heading', { level: 1, name: 'Hello world' });

    expect(await findByRole('combobox', { name: 'Language' })).toBeInTheDocument();
  });

  test('says so when the post is not found', async () => {
    const { findByRole, container } = setup('nope');

    expect(await findByRole('heading', { level: 1, name: 'Post not found' })).toBeInTheDocument();
    expect(container.querySelector('article')).toBeNull();
  });

  test('links back to the list of posts', async () => {
    const { findByRole } = setup('hello-world');

    expect(await findByRole('link', { name: /All posts/ })).toHaveAttribute('href', '/blog');
  });
});
