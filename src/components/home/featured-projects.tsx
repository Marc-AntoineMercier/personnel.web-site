import { createMemo, For, Show } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { paths } from '@/router';
import { getProjects } from '@/services/projects';
import { ProjectCard } from '../project-card';
import { TextLink } from '../text-link';
import { Section } from './section';

const LIMIT = 3;

export function FeaturedProjects() {
  const i18n = useI18n();

  const projects = createMemo(() => {
    const featured = getProjects(i18n.locale, { featured: true });

    return (featured.length > 0 ? featured : getProjects(i18n.locale)).slice(
      0,
      LIMIT,
    );
  });

  return (
    <Section
      id="projects"
      title={i18n.t('projects.title')}
      caption={i18n.t('projects.caption')}
    >
      <Show
        when={projects().length > 0}
        fallback={<p class="text-muted">{i18n.t('projects.empty')}</p>}
      >
        <ul class="grid gap-6 md:grid-cols-2 md:[&>li:first-child]:col-span-2">
          <For each={projects()}>
            {(project) => (
              <li class="flex">
                <ProjectCard project={project} />
              </li>
            )}
          </For>
        </ul>
        <p class="mt-8">
          <TextLink href={paths.projects()}>{i18n.t('projects.all')}</TextLink>
        </p>
      </Show>
    </Section>
  );
}
