import type { TranslationArgs, TranslationKey } from '@/contexts/i18n/i18n.types';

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

export type ToastTranslation = {
  readonly key: TranslationKey;
  readonly args?: TranslationArgs;
};

export type ToastMessage = string | ToastTranslation;

export type Toast = {
  id: number;
  type: ToastType;
  message: ToastMessage;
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
  show: (message: ToastMessage, options?: ToastOptions) => number;
  info: (message: ToastMessage, options?: ToastShortcutOptions) => number;
  success: (message: ToastMessage, options?: ToastShortcutOptions) => number;
  error: (message: ToastMessage, options?: ToastShortcutOptions) => number;
  dismiss: (id: number) => void;
  clear: () => void;
};
