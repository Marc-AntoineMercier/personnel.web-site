import { render } from '@solidjs/testing-library';
import type { JSX } from '@solidjs/web';

import { I18nProvider, ThemeProvider, ToastProvider } from '@/contexts';

export function renderApp(ui: () => JSX.Element, locale = 'fr') {
  window.localStorage.clear();
  window.localStorage.setItem('locale', locale);

  return render(() => (
    <ThemeProvider>
      <I18nProvider>
        <ToastProvider>{ui()}</ToastProvider>
      </I18nProvider>
    </ThemeProvider>
  ));
}
