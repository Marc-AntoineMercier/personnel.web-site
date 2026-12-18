import { render } from '@solidjs/testing-library';
import { beforeEach, describe, expect, test } from 'vitest';

import { I18nProvider } from '@/contexts';
import Home from '@/routes/index';

describe('<Home />', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test('renders the heading in the stored language', () => {
    window.localStorage.setItem('locale', 'en');

    const { getByRole } = render(() => (
      <I18nProvider>
        <Home />
      </I18nProvider>
    ));

    expect(getByRole('heading', { level: 1 })).toHaveTextContent('Hello');
  });
});
