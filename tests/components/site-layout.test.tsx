import { describe, expect, test } from 'vitest';

import { SiteLayout } from '@/components';

import { renderApp } from '../helpers/render-app';

function layout(locale = 'fr') {
  return renderApp(
    () => (
      <SiteLayout>
        <h1>Contenu</h1>
      </SiteLayout>
    ),
    locale,
  );
}

describe('<SiteLayout />', () => {
  test('has the four landmarks around the page content', () => {
    const { getByRole } = layout();

    expect(getByRole('banner')).toBeInTheDocument();
    expect(getByRole('navigation')).toBeInTheDocument();
    expect(getByRole('main')).toContainElement(
      getByRole('heading', { name: 'Contenu' }),
    );
    expect(getByRole('contentinfo')).toBeInTheDocument();
  });

  test('puts the skip link first and points it at the main landmark', () => {
    const { getByRole, container } = layout();

    const skip = getByRole('link', { name: 'Aller au contenu' });

    expect(container.querySelector('a')).toBe(skip);
    expect(skip).toHaveAttribute('href', '#main');
    expect(getByRole('main')).toHaveAttribute('id', 'main');
  });

  test('links the sections of the home page, then the blog', () => {
    const { getByRole } = layout();
    const navigation = getByRole('navigation', {
      name: 'Navigation principale',
    });
    const links = [...navigation.querySelectorAll('a')];

    expect(links.map((link) => link.textContent)).toEqual([
      'Projets',
      'Compétences',
      'À propos',
      'Blog',
      'Contact',
    ]);
    expect(links[0]?.getAttribute('href')).toMatch(/#projects$/);
    expect(links[3]?.getAttribute('href')).toMatch(/\/blog$/);
  });

  test('names the site after the profile and links back to the home page', () => {
    const { getByRole } = layout();

    expect(
      getByRole('link', { name: 'Marc-Antoine Mercier' }),
    ).toHaveAttribute('href', expect.stringMatching(/\/$/));
  });

  test('offers the theme and language selectors', () => {
    const { getByRole } = layout();

    expect(getByRole('button', { name: /Thème/ })).toBeInTheDocument();
    expect(getByRole('button', { name: /Langue/ })).toBeInTheDocument();
  });

  test('shows the copyright, the channels and the email in the footer', () => {
    const { getByRole } = layout();
    const footer = getByRole('contentinfo');

    expect(footer).toHaveTextContent(
      `© ${new Date().getFullYear()} Marc-Antoine Mercier`,
    );
    expect(footer.querySelector('a[href^="https://github.com"]')).toHaveAttribute(
      'target',
      '_blank',
    );
    expect(footer.querySelector('a[href^="mailto:"]')).not.toBeNull();
  });

  test('speaks English when the stored language is English', () => {
    const { getByRole } = layout('en');

    expect(getByRole('link', { name: 'Skip to content' })).toBeInTheDocument();
    expect(getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
  });
});
