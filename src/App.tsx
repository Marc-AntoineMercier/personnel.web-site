import type { ParentProps } from 'solid-js';
import { Router } from '@/router';
import { RouterLoading, SiteLayout } from '@/components';
import {
  CursorProvider,
  I18nProvider,
  ThemeProvider,
  ToastProvider,
} from '@/contexts';
import '@/styles/index.css';

function Shell(props: ParentProps) {
  return (
    <SiteLayout>
      <RouterLoading>{props.children}</RouterLoading>
    </SiteLayout>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <CursorProvider>
          <ToastProvider>
            <Router>{Shell}</Router>
          </ToastProvider>
        </CursorProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
