import { Show } from 'solid-js';
import type { ParentProps } from 'solid-js';
import { cursor } from '@/directives';

export type CardProps = ParentProps<{
  href?: string;
  class?: string;
}>;

const BASE =
  "relative block rounded-sm border border-border bg-surface p-6 pl-7 before:absolute before:inset-y-5 before:-left-px before:w-[3px] before:bg-accent before:content-['']";

const LINK =
  'transition-colors hover:border-accent motion-reduce:transition-none';

export function Card(props: CardProps) {
  return (
    <Show
      when={props.href}
      fallback={<div class={[BASE, props.class]}>{props.children}</div>}
    >
      {(href) => (
        <a
          ref={cursor({ behavior: 'frame' })}
          href={href()}
          class={[BASE, LINK, props.class]}
        >
          {props.children}
        </a>
      )}
    </Show>
  );
}
