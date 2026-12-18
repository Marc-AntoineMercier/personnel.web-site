import { Router } from '@/router';
import { RouterLoading } from '@/components';
import { I18nProvider, ToastProvider } from '@/contexts';
import '@/styles/index.css';

export default function App() {
  return (
    <I18nProvider>
      <ToastProvider>
        <Router>{RouterLoading}</Router>
      </ToastProvider>
    </I18nProvider>
  );
}
