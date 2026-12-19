import { Show } from 'solid-js';
import type { ParentProps } from 'solid-js';
import { Container } from '../container';

export type SectionProps = ParentProps<{
  id: string;
  title: string;
  caption?: string;
}>;

export function Section(props: SectionProps) {
  return (
    <section
      id={props.id}
      aria-labelledby={`${props.id}-title`}
      class="scroll-mt-6 border-t border-border py-16"
    >
      <Container class="grid gap-8 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-12">
        <header>
          <h2
            id={`${props.id}-title`}
            class="font-heading text-heading text-foreground"
          >
            {props.title}
          </h2>
          <Show when={props.caption}>
            <p class="mt-2 text-small text-muted">{props.caption}</p>
          </Show>
        </header>
        <div>{props.children}</div>
      </Container>
    </section>
  );
}
