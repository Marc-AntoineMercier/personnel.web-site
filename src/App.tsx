import { Router } from '@/router';
import { Cursor, RouterLoading } from '@/components';
import {
  CursorProvider,
  I18nProvider,
  ThemeProvider,
  ToastProvider,
} from '@/contexts';
import '@/styles/index.css';

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <CursorProvider>
          <ToastProvider>
            <Cursor />
            <Router>{RouterLoading}</Router>
          </ToastProvider>
        </CursorProvider>
      </I18nProvider>
    </ThemeProvider>

  );
}
