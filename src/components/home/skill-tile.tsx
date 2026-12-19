import { Show } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { paths } from '@/router';
import type { HighlightedSkill } from '@/services/skills';
import { BrandIcon } from '../brand-icon';
import { Card } from '../card';

export type SkillTileProps = {
  skill: HighlightedSkill;
};

export function SkillTile(props: SkillTileProps) {
  const i18n = useI18n();

  const count = () =>
    props.skill.projectCount === 1
      ? i18n.t('skills.projects.one')
      : i18n.t('skills.projects.other', { count: props.skill.projectCount });

  return (
    <Card
      href={
        props.skill.projectCount > 0
          ? paths.projects({ q: `skill:${props.skill.id}` })
          : undefined
      }
      class="h-full w-full"
    >
      <Show when={props.skill.icon}>
        {(icon) => (
          <div class="mb-4 text-foreground">
            <BrandIcon icon={icon()} size="lg" />
          </div>
        )}
      </Show>
      <p class="font-heading text-subheading text-foreground">
        {props.skill.name}
      </p>
      <p class="mt-1 text-small text-muted">{props.skill.category}</p>
      <Show when={props.skill.projectCount > 0}>
        <p class="mt-4 text-small text-foreground">{count()}</p>
      </Show>
    </Card>
  );
}
