import { fireEvent } from '@solidjs/testing-library';
import { flush } from 'solid-js';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { Contact, Hero } from '@/components';
import { PROFILE } from '@/content/profile';
import { getProfile } from '@/services';

import { renderApp } from '../helpers/render-app';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('<Hero />', () => {
  test('names the person in the only level one heading', () => {
    const { getByRole } = renderApp(() => <Hero />);

    expect(getByRole('heading', { level: 1 })).toHaveTextContent(PROFILE.name);
  });

  test('shows the role, the headline and the availability in the language of the site', () => {
    const { container } = renderApp(() => <Hero />, 'en');

    const profile = getProfile('en');

    expect(container).toHaveTextContent(profile.roles.join(', '));
    expect(container).toHaveTextContent(profile.headline);
    expect(container).toHaveTextContent(profile.availability.label);
  });

  test('leads to the contact section and offers the CV in the language of the site', () => {
    const { getByRole } = renderApp(() => <Hero />, 'en');

    expect(getByRole('link', { name: 'Contact me' })).toHaveAttribute('href', '#contact');

    const cv = getByRole('link', { name: 'Download my CV' });

    expect(cv).toHaveAttribute('href', expect.stringMatching(/files\/cv-en\.pdf$/));
    expect(cv).toHaveAttribute('download');
  });

  test('offers the French CV in French', () => {
    const { getByRole } = renderApp(() => <Hero />);

    expect(getByRole('link', { name: 'Télécharger le CV' })).toHaveAttribute(
      'href',
      expect.stringMatching(/files\/cv-fr\.pdf$/),
    );
  });
});

describe('<Contact />', () => {
  test('is the contact section, labelled by its title', () => {
    const { getByRole } = renderApp(() => <Contact />);

    expect(getByRole('region', { name: 'Contact' })).toHaveAttribute('id', 'contact');
  });

  test('offers to write an email to the address of the profile', () => {
    const { getByRole } = renderApp(() => <Contact />);

    expect(getByRole('link', { name: 'Écrire un courriel' })).toHaveAttribute(
      'href',
      `mailto:${PROFILE.contact.email}`,
    );
  });

  test('lists the other channels as external links', () => {
    const { getByRole } = renderApp(() => <Contact />);
    const channel = getProfile('fr').contact.channels[0]!;

    expect(getByRole('link', { name: channel.label })).toHaveAttribute(
      'target',
      '_blank',
    );
  });

  test('copies the address and says so', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });

    const { getByRole, findByText } = renderApp(() => <Contact />);

    fireEvent.click(getByRole('button', { name: "Copier l'adresse" }));
    flush();

    expect(writeText).toHaveBeenCalledWith(PROFILE.contact.email);
    expect(await findByText('Adresse copiée.')).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  test('says so when the address cannot be copied', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });

    const { getByRole, findByRole } = renderApp(() => <Contact />);

    fireEvent.click(getByRole('button', { name: "Copier l'adresse" }));
    flush();

    expect(await findByRole('alert')).toHaveTextContent(
      "Impossible de copier l'adresse.",
    );
    vi.unstubAllGlobals();
  });
});
