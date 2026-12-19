import { fireEvent, render } from '@solidjs/testing-library';
import { flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { I18nProvider, ThemeProvider, ToastProvider } from '@/contexts';
import Styleguide, { route } from '@/routes/styleguide';

function page(Page: typeof Styleguide) {
  return render(() => (
    <ThemeProvider>
      <I18nProvider>
        <ToastProvider>
          <Page />
        </ToastProvider>
      </I18nProvider>
    </ThemeProvider>
  ));
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('<Styleguide /> in development', () => {
  test('shows its title and eight sections', () => {
    const { getByRole, getAllByRole } = page(Styleguide);

    expect(
      getByRole('heading', { level: 1, name: 'Guide de style' }),
    ).toBeInTheDocument();
    expect(getAllByRole('heading', { level: 2 })).toHaveLength(8);
  });

  test('shows the buttons of both variants, as buttons, links and disabled', () => {
    const { getByRole } = page(Styleguide);

    expect(getByRole('button', { name: 'Bouton plein' })).toHaveClass(
      'bg-foreground',
    );
    expect(getByRole('link', { name: 'Lien à trait' })).toHaveClass(
      'border-foreground',
    );
    expect(getByRole('button', { name: 'Plein désactivé' })).toBeDisabled();
    expect(getByRole('button', { name: 'À trait désactivé' })).toBeDisabled();
  });

  test('shows an external link that opens in a new tab', () => {
    const { getByRole } = page(Styleguide);

    expect(getByRole('link', { name: 'un lien externe' })).toHaveAttribute(
      'target',
      '_blank',
    );
  });

  test('shows the four chip looks', () => {
    const { getByText } = page(Styleguide);

    const labels = ['Maîtrisé', 'Pratiqué', 'En apprentissage', 'Neutre'];
    const looks = new Set(labels.map((label) => getByText(label).className));

    expect(looks.size).toBe(labels.length);
  });

  test('shows a card that is a link next to a plain one', () => {
    const { getByRole } = page(Styleguide);

    expect(getByRole('link', { name: /Carte lien/ })).toHaveAttribute(
      'data-cursor',
      'frame',
    );
  });

  test('fires a toast of each type from its button', () => {
    const { getByRole } = page(Styleguide);

    fireEvent.click(getByRole('button', { name: 'Notification de succès' }));
    flush();
    expect(getByRole('status')).toHaveTextContent('Enregistré');

    fireEvent.click(getByRole('button', { name: "Notification d'erreur" }));
    flush();
    expect(getByRole('alert')).toHaveTextContent('Échec');
  });

  test('shows the callout and both selectors', () => {
    const { getByRole } = page(Styleguide);

    expect(getByRole('complementary')).toBeInTheDocument();
    expect(getByRole('button', { name: /Theme|Thème/ })).toBeInTheDocument();
    expect(getByRole('button', { name: /Language|Langue/ })).toBeInTheDocument();
  });
});

describe('<Styleguide /> outside development', () => {
  test('is the not found page and shows no style guide', async () => {
    vi.stubEnv('DEV', false);
    vi.resetModules();

    const { default: Page, route: productionRoute } = await import(
      '@/routes/styleguide'
    );
    const { renderApp } = await import('../helpers/render-app');
    const { getByText, queryByText } = renderApp(() => <Page />, 'fr');

    expect(getByText('Page introuvable')).toBeInTheDocument();
    expect(queryByText('Guide de style')).toBeNull();
    expect(productionRoute.preload).toBeTypeOf('function');
  });
});

describe('route', () => {
  test('has a preload', () => {
    expect(route.preload).toBeTypeOf('function');
  });
});
