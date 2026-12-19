import { Show } from 'solid-js';
import type { ParentProps } from 'solid-js';
import type { SkillIcon, SkillLevel } from '@/services/skills/skill.types';
import { BrandIcon } from './brand-icon';

export type ChipVariant = SkillLevel | 'neutral';

export type ChipProps = ParentProps<{
  variant?: ChipVariant;
  icon?: SkillIcon;
  class?: string;
}>;

const BASE =
  'inline-flex items-center gap-2 rounded-full border px-3 py-0.5 text-small';

const VARIANT_CLASSES: Record<ChipVariant, string> = {
  core: 'border-foreground bg-foreground text-background',
  practiced: 'border-foreground text-foreground',
  learning: 'border-dashed border-muted text-muted',
  neutral: 'border-border text-foreground',
};

export function Chip(props: ChipProps) {
  return (
    <span
      class={[BASE, VARIANT_CLASSES[props.variant ?? 'neutral'], props.class]}
    >
      <Show when={props.icon}>{(icon) => <BrandIcon icon={icon()} />}</Show>
      {props.children}
    </span>
  );
}
