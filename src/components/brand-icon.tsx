import type { SkillIcon } from '@/services/skills/skill.types';

export type BrandIconSize = 'sm' | 'lg';

export type BrandIconProps = {
  icon: SkillIcon;
  size?: BrandIconSize;
  class?: string;
};

const SIZE_CLASSES: Record<BrandIconSize, string> = {
  sm: 'size-4.5',
  lg: 'size-8',
};

export function BrandIcon(props: BrandIconProps) {
  return (
    <img
      src={props.icon}
      alt=""
      aria-hidden="true"
      class={[
        'shrink-0 object-contain',
        SIZE_CLASSES[props.size ?? 'sm'],
        props.class,
      ]}
    />
  );
}
