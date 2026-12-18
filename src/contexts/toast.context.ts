import { createContext, useContext } from 'solid-js';

export const TOAST_TYPES = ['info', 'success', 'error'] as const;
export type ToastType = (typeof TOAST_TYPES)[number];

export const TOAST_POSITIONS = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
] as const;
export type ToastPosition = (typeof TOAST_POSITIONS)[number];

export type Toast = {
  id: number;
  type: ToastType;
  message: string;
  duration: number;
};

export type ToastOptions = {
  type?: ToastType;
  duration?: number;
};

export type ToastShortcutOptions = Omit<ToastOptions, 'type'>;

export type ToastConfig = {
  defaultDuration?: number;
  maxToasts?: number;
  position?: ToastPosition;
  dismissible?: boolean;
};

export type ResolvedToastConfig = Readonly<Required<ToastConfig>>;

export const DEFAULT_TOAST_CONFIG: ResolvedToastConfig = {
  defaultDuration: 4000,
  maxToasts: 5,
  position: 'bottom-right',
  dismissible: true,
};

export type ToastContextValue = {
  config: ResolvedToastConfig;
  toasts: { readonly items: readonly Toast[] };
  show: (message: string, options?: ToastOptions) => number;
  info: (message: string, options?: ToastShortcutOptions) => number;
  success: (message: string, options?: ToastShortcutOptions) => number;
  error: (message: string, options?: ToastShortcutOptions) => number;
  dismiss: (id: number) => void;
  clear: () => void;
};

export const ToastContext = createContext<ToastContextValue>();


export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);

  if (!context) throw new Error('useToast must be used within a ToastProvider');

  return context;
}
