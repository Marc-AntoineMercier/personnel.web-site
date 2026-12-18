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
