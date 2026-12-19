import { For } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { paths } from '@/router';
import {
  formatProjectPeriod,
  getProjectCategoryLabel,
} from '@/services/projects';
import { getSkillIcon, getSkillName } from '@/services/skills';
import type { Project } from '@/services/projects/project.types';
import { Card } from './card';
import { Chip } from './chip';

export type ProjectCardProps = {
  project: Project;
};

export function ProjectCard(props: ProjectCardProps) {
  const i18n = useI18n();

  return (
    <Card href={paths.projects(props.project.slug)()} class="h-full w-full">
      <div class="flex items-baseline justify-between gap-4 text-small text-muted">
        <span>
          {getProjectCategoryLabel(props.project.category, i18n.locale)}
        </span>
        <span>
          {formatProjectPeriod(
            props.project.period,
            i18n.locale,
            i18n.t('projects.ongoing'),
          )}
        </span>
      </div>
      <h3 class="mt-2 font-heading text-subheading text-foreground">
        {props.project.title}
      </h3>
      <p class="mt-2 text-muted">{props.project.summary}</p>
      <ul class="mt-4 flex flex-wrap gap-2">
        <For each={props.project.skills}>
          {(skill) => (
            <li>
              <Chip icon={getSkillIcon(skill)}>{getSkillName(skill)}</Chip>
            </li>
          )}
        </For>
      </ul>
    </Card>
  );
}
