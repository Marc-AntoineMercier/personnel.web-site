import { render } from '@solidjs/testing-library';
import { beforeEach, describe, expect, test } from 'vitest';

import { I18nProvider, ThemeProvider } from '@/contexts';
import Home from '@/routes/index';

describe('<Home />', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test('renders the heading in the stored language', () => {
    window.localStorage.setItem('locale', 'en');

    const { getByRole } = render(() => (
      <ThemeProvider>
        <I18nProvider>
          <Home />
        </I18nProvider>
      </ThemeProvider>
    ));

    expect(getByRole('heading', { level: 1 })).toHaveTextContent('Hello');
  });
});
