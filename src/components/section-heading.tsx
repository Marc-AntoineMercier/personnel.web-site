import { Kicker } from './kicker';

export type SectionHeadingProps = {
  number?: string;
  kicker: string;
  title: string;
  class?: string;
};

export function SectionHeading(props: SectionHeadingProps) {
  return (
    <header class={props.class}>
      <Kicker number={props.number}>{props.kicker}</Kicker>
      <h2 class="mt-3 font-heading text-heading text-foreground">
        {props.title}
      </h2>
    </header>
  );
}
