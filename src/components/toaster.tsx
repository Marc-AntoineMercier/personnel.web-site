import { For, Show } from 'solid-js';
import { useToast } from '@/contexts/toast/toast.context';
import type {
  Toast,
  ToastPosition,
  ToastType,
} from '@/contexts/toast/toast.types';
import { X } from '@lucide/solid';
import { useI18n } from '@/contexts/i18n/i18n.context';

const typeClasses: Record<ToastType, string> = {
  info: 'border-sky-300 bg-sky-50 text-sky-900',
  success: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  error: 'border-red-300 bg-red-50 text-red-900',
} as const;

const positionClasses: Record<ToastPosition, string> = {
  'top-left': 'top-4 left-4',
  'top-center': 'top-4 left-1/2 -translate-x-1/2',
  'top-right': 'top-4 right-4',
  'bottom-left': 'bottom-4 left-4',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
  'bottom-right': 'bottom-4 right-4',
} as const;

export type ToastItemProps = { toast: Toast };

export function ToastItem(props: ToastItemProps) {
  const toast = useToast();
  const i18n = useI18n();

  const text = () => {
    const message = props.toast.message;
    return typeof message === 'string'
      ? message
      : i18n.t(message.key, message.args);
  };

  return (
    <div
      role={props.toast.type === 'error' ? 'alert' : 'status'}
      class={[
        'pointer-events-auto flex items-start gap-3 rounded-lg border p-3 shadow-lg',
        typeClasses[props.toast.type],
      ]}
    >
      <p class="flex-1 text-sm">{text()}</p>
      <Show when={toast.config.dismissible}>
        <button
          type="button"
          aria-label={i18n.t('toast.close')}
          class="-m-1 rounded p-1 text-lg leading-none opacity-60 hover:opacity-100"
          onClick={() => toast.dismiss(props.toast.id)}
        >
          <X class="h-4 w-4" />
        </button>
      </Show>
    </div>
  );
}

export function Toaster() {
  const toast = useToast();

  return (
    <div
      aria-live="polite"
      class={[
        'pointer-events-none fixed z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2',
        positionClasses[toast.config.position],
      ]}
    >
      <For each={toast.toasts.items}>
        {(item) => <ToastItem toast={item} />}
      </For>
    </div>
  );
}
