import type { SkillIcon } from '@/services/skills/skill.types';

export type BrandIconSize = 'sm' | 'lg';

export type BrandIconProps = {
  icon: SkillIcon;
  size?: BrandIconSize;
  class?: string;
};

const SIZE_CLASSES: Record<BrandIconSize, string> = {
  sm: 'size-4',
  lg: 'size-8',
};

export function BrandIcon(props: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      class={['shrink-0', SIZE_CLASSES[props.size ?? 'sm'], props.class]}
    >
      <path d={props.icon.path} />
    </svg>
  );
}
