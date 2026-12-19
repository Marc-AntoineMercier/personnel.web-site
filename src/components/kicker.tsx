import { Show } from 'solid-js';
import type { ParentProps } from 'solid-js';

export type KickerProps = ParentProps<{ number?: string; class?: string }>;

export function Kicker(props: KickerProps) {
  return (
    <p
      class={[
        "flex items-center gap-3 text-label uppercase text-muted before:h-px before:w-7 before:bg-foreground before:content-['']",
        props.class,
      ]}
    >
      <Show when={props.number}>
        <span class="font-semibold text-accent">{props.number}</span>
      </Show>
      {props.children}
    </p>
  );
}
