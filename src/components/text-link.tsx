import type { ParentProps } from 'solid-js';
import { cursor } from '@/directives';

export type TextLinkProps = ParentProps<{
  href: string;
  external?: boolean;
  download?: string;
  class?: string;
}>;

export function TextLink(props: TextLinkProps) {
  return (
    <a
      ref={cursor({ behavior: 'underline' })}
      href={props.href}
      download={props.download}
      target={props.external ? '_blank' : undefined}
      rel={props.external ? 'noopener noreferrer' : undefined}
      class={[
        'text-foreground underline decoration-accent decoration-1 underline-offset-4 hover:text-accent',
        props.class,
      ]}
    >
      {props.children}
    </a>
  );
}
