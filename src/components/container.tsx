import type { ParentProps } from 'solid-js';

export type ContainerProps = ParentProps<{ class?: string }>;

export function Container(props: ContainerProps) {
  return (
    <div class={['mx-auto w-full max-w-5xl px-6 md:px-8', props.class]}>
      {props.children}
    </div>
  );
}
