import { Router } from '@/router';
import { RouterLoading } from '@/components';
import { ToastProvider } from '@/contexts';
import '@/styles/index.css';

export default function App() {
  return (
    <ToastProvider>
      <Router>{RouterLoading}</Router>
    </ToastProvider>
  );
}
