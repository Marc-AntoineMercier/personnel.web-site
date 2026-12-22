import { Show } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { cursor } from '@/directives';
import { paths } from '@/router';
import type { SkillEntry } from '@/services/skills';
import { Chip } from '../chip';

export type SkillChipProps = {
  skill: SkillEntry;
};

export function SkillChip(props: SkillChipProps) {
  const i18n = useI18n();

  const chip = (title?: string) => (
    <Chip variant={props.skill.level} icon={props.skill.icon} title={title}>
      {props.skill.name}
      <span class="sr-only">, {i18n.t(`level.${props.skill.level}`)}</span>
    </Chip>
  );

  return (
    <Show
      when={props.skill.projectCount > 0}
      fallback={chip(i18n.t('skills.noProject'))}
    >
      <a
        href={paths.projects({ q: `skill:${props.skill.id}` })}
        title={i18n.t('skills.seeProjects', { name: props.skill.name })}
        ref={cursor({ behavior: 'frame' })}
        class="inline-flex rounded-full"
      >
        {chip()}
      </a>
    </Show>
  );
}
