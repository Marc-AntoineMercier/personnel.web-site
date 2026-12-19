import type { ParentProps } from 'solid-js';

export type CalloutProps = ParentProps<{ title?: string }>;

export function Callout(props: CalloutProps) {
  return (
    <aside class="my-6 rounded border-l-4 border-accent bg-surface p-4">
      {props.title ? <p class="mb-1 font-semibold">{props.title}</p> : null}
      <div>{props.children}</div>
    </aside>
  );
}
