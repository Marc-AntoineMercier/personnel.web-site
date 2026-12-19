import { For, Show } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { useToast } from '@/contexts/toast/toast.context';
import type {
  Toast,
  ToastPosition,
  ToastType,
} from '@/contexts/toast/toast.types';
import X from '@lucide/solid/icons/x';

const typeClasses: Record<ToastType, string> = {
  info: 'border-border bg-surface before:bg-foreground',
  success:
    'border-success/40 bg-[color-mix(in_srgb,var(--color-success)_14%,var(--color-surface))] before:bg-success',
  error:
    'border-danger/40 bg-[color-mix(in_srgb,var(--color-danger)_14%,var(--color-surface))] before:bg-danger',
};

const positionClasses: Record<ToastPosition, string> = {
  'top-left': 'top-4 left-4',
  'top-center': 'top-4 left-1/2 -translate-x-1/2',
  'top-right': 'top-4 right-4',
  'bottom-left': 'bottom-4 left-4',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
  'bottom-right': 'bottom-4 right-4',
};

export type ToastItemProps = { toast: Toast };

export function ToastItem(props: ToastItemProps) {
  const i18n = useI18n();
  const toast = useToast();

  return (
    <div
      role={props.toast.type === 'error' ? 'alert' : 'status'}
      class={[
        "pointer-events-auto relative flex items-start gap-3 rounded-sm border p-3 pl-5 text-foreground before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:content-['']",
        typeClasses[props.toast.type],
      ]}
    >
      <p class="flex-1 text-sm">{props.toast.message}</p>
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
