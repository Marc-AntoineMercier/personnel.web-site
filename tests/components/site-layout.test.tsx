import { fireEvent } from '@solidjs/testing-library';
import { afterEach, describe, expect, test, vi } from 'vitest';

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
    expect(
      getByRole('navigation', { name: 'Navigation principale' }),
    ).toBeInTheDocument();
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

describe('<SiteFooter /> in the layout', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('names the site after the profile, with the role', () => {
    const { getByRole } = layout();
    const footer = getByRole('contentinfo');

    expect(footer).toHaveTextContent('Marc-Antoine Mercier');
    expect(footer).toHaveTextContent('Développeur');
  });

  test('repeats the links of the main navigation under its own label', () => {
    const { getByRole } = layout();
    const main = [
      ...getByRole('navigation', { name: 'Navigation principale' }).querySelectorAll('a'),
    ];
    const browse = [...getByRole('navigation', { name: 'Parcourir' }).querySelectorAll('a')];

    expect(browse.map((link) => link.textContent)).toEqual(
      main.map((link) => link.textContent),
    );
    expect(browse.map((link) => link.getAttribute('href'))).toEqual(
      main.map((link) => link.getAttribute('href')),
    );
  });

  test('says how to reach me: the email, the channels and the CV in the current language', () => {
    const { getByRole } = layout();
    const footer = getByRole('contentinfo');
    const cv = getByRole('link', { name: 'Télécharger le CV' });

    expect(footer).toContainElement(getByRole('heading', { name: 'Me joindre' }));
    expect(footer.querySelector('a[href^="mailto:"]')).not.toBeNull();
    expect(footer.querySelector('a[href="https://github.com/Marc-AntoineMercier"]')).not.toBeNull();
    expect(footer).toContainElement(cv);
    expect(cv.getAttribute('href')).toMatch(/files\/cv-fr\.pdf$/);
    expect(cv).toHaveAttribute('download', 'CV-Marc-Antoine-Mercier.pdf');
  });

  test('gives the English CV when the language is English', () => {
    const { getByRole } = layout('en');

    expect(
      getByRole('link', { name: 'Download my CV' }).getAttribute('href'),
    ).toMatch(/files\/cv-en\.pdf$/);
  });

  test('says what the site is made with and links to its source code', () => {
    const { getByRole } = layout();
    const footer = getByRole('contentinfo');
    const source = getByRole('link', { name: 'Code source' });

    expect(footer).toContainElement(getByRole('heading', { name: 'Ce site' }));
    expect(footer).toHaveTextContent('Solid');
    expect(footer).toHaveTextContent('Tailwind CSS');
    expect(footer).toHaveTextContent('Vite');
    expect(source).toHaveAttribute(
      'href',
      'https://github.com/Marc-AntoineMercier/personnel.web-site',
    );
    expect(source).toHaveAttribute('target', '_blank');
  });

  test('goes back to the top of the page without animation', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const { getByRole } = layout();

    fireEvent.click(getByRole('button', { name: 'Haut de page' }));

    expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
  });

  test('speaks English when the language is English', () => {
    const { getByRole } = layout('en');

    expect(getByRole('navigation', { name: 'Browse' })).toBeInTheDocument();
    expect(getByRole('heading', { name: 'Reach me' })).toBeInTheDocument();
    expect(getByRole('heading', { name: 'This site' })).toBeInTheDocument();
    expect(getByRole('link', { name: 'Source code' })).toBeInTheDocument();
    expect(getByRole('button', { name: 'Back to top' })).toBeInTheDocument();
  });
});
