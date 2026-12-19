import type { ParentProps } from 'solid-js';

export type CalloutProps = ParentProps<{ title?: string }>;

export function Callout(props: CalloutProps) {
  return (
    <aside class="my-6 rounded-sm border border-l-[3px] border-border border-l-accent bg-surface p-4">
      {props.title ? (
        <p class="mb-1 font-heading font-semibold">{props.title}</p>
      ) : null}
      <div>{props.children}</div>
    </aside>
  );
}
