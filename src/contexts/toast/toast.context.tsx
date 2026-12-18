import { createContext, useContext, type ParentProps } from 'solid-js';
import { Toaster } from '@/components';
import { createToasts } from './toast';
import type {
  ResolvedToastConfig,
  ToastConfig,
  ToastContextValue,
} from './toast.types';

export const DEFAULT_TOAST_CONFIG: ResolvedToastConfig = {
  defaultDuration: 4000,
  maxToasts: 5,
  position: "bottom-right",
  dismissible: true,
} as const;

export const ToastContext = createContext<ToastContextValue>();

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);

  if (!context) throw new Error('useToast must be used within a ToastProvider');

  return context;
}

export function ToastProvider(props: ParentProps<ToastConfig>) {
  return (
    <ToastContext value={createToasts(props)}>
      {props.children}
      <Toaster />
    </ToastContext>
  );
}
