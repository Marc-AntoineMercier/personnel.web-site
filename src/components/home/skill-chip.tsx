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

  const title = () =>
    props.skill.projectCount > 0
      ? i18n.t('skills.seeProjects', { name: props.skill.name })
      : i18n.t('skills.noProject');

  return (
    <a
      href={paths.projects({ q: `skill:${props.skill.id}` })}
      title={title()}
      ref={cursor({ behavior: 'frame' })}
      class="inline-flex rounded-full"
    >
      <Chip variant={props.skill.level} icon={props.skill.icon}>
        {props.skill.name}
        <span class="sr-only">, {i18n.t(`level.${props.skill.level}`)}</span>
      </Chip>
    </a>
  );
}
