import { Show } from 'solid-js';
import type { ParentProps } from 'solid-js';
import { cursor } from '@/directives';

export const BUTTON_VARIANTS = ['solid', 'outline'] as const;

export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

export type ButtonProps = ParentProps<{
  variant?: ButtonVariant;
  href?: string;
  download?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  'aria-expanded'?: 'true' | 'false';
  'aria-controls'?: string;
  class?: string;
  onClick?: (event: MouseEvent) => void;
}>;

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-small font-medium transition-colors motion-reduce:transition-none disabled:opacity-50';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  solid: 'bg-foreground text-background hover:bg-accent',
  outline:
    'border border-foreground text-foreground hover:border-accent hover:text-accent',
};

export function Button(props: ButtonProps) {
  const classes = () => [
    BASE,
    VARIANT_CLASSES[props.variant ?? 'solid'],
    props.class,
  ];

  return (
    <Show
      when={props.href}
      fallback={
        <button
          ref={cursor({ behavior: 'frame' })}
          type={props.type ?? 'button'}
          disabled={props.disabled}
          aria-expanded={props['aria-expanded']}
          aria-controls={props['aria-controls']}
          class={classes()}
          onClick={props.onClick}
        >
          {props.children}
        </button>
      }
    >
      {(href) => (
        <a
          ref={cursor({ behavior: 'frame' })}
          href={href()}
          download={props.download}
          class={classes()}
          onClick={props.onClick}
        >
          {props.children}
        </a>
      )}
    </Show>
  );
}
