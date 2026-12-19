import { createStore, onCleanup } from 'solid-js';
import { DEFAULT_TOAST_CONFIG } from './toast.context';
import type {
  ResolvedToastConfig,
  Toast,
  ToastConfig,
  ToastContextValue,
  ToastMessage,
  ToastOptions,
} from './toast.types';

export function createToasts(props: ToastConfig): ToastContextValue {
  const config: ResolvedToastConfig = {
    get defaultDuration() {
      return props.defaultDuration ?? DEFAULT_TOAST_CONFIG.defaultDuration;
    },
    get maxToasts() {
      return props.maxToasts ?? DEFAULT_TOAST_CONFIG.maxToasts;
    },
    get position() {
      return props.position ?? DEFAULT_TOAST_CONFIG.position;
    },
    get dismissible() {
      return props.dismissible ?? DEFAULT_TOAST_CONFIG.dismissible;
    },
  };

  const [toasts, setToasts] = createStore<{ items: Toast[] }>({ items: [] });
  const timers = new Map<number, ReturnType<typeof setTimeout>>();
  let nextId = 1;

  function clearTimer(id: number) {
    const timer = timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timers.delete(id);
    }
  }

  function clearAllTimers() {
    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();
  }

  function dismiss(id: number) {
    clearTimer(id);
    setToasts((s) => {
      const index = s.items.findIndex((item) => item.id === id);
      if (index >= 0) s.items.splice(index, 1);
    });
  }

  function clear() {
    clearAllTimers();
    setToasts((s) => {
      s.items.splice(0, s.items.length);
    });
  }

  function show(message: ToastMessage, options: ToastOptions = {}): number {
    const id = nextId++;
    const item: Toast = {
      id,
      message,
      type: options.type ?? 'info',
      duration: options.duration ?? config.defaultDuration,
    };

    const evicted: number[] = [];

    setToasts((s) => {
      s.items.push(item);

      const overflow =
        config.maxToasts > 0 ? s.items.length - config.maxToasts : 0;
      for (let i = 0; i < overflow; i++) evicted.push(s.items[i]!.id);
      if (overflow > 0) s.items.splice(0, overflow);
    });

    for (const old of evicted) clearTimer(old);

    if (item.duration > 0) {
      timers.set(
        id,
        setTimeout(() => dismiss(id), item.duration),
      );
    }

    return id;
  }

  onCleanup(clearAllTimers);

  return {
    config,
    toasts,
    show,
    info: (message, options) => show(message, { ...options, type: 'info' }),
    success: (message, options) =>
      show(message, { ...options, type: 'success' }),
    error: (message, options) => show(message, { ...options, type: 'error' }),
    dismiss,
    clear,
  };
}
