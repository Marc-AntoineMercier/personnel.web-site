import { Title } from '@solidjs/meta';
import { createMemo, For, Show } from 'solid-js';
import { Container, ProjectCard } from '@/components';
import { useI18n } from '@/contexts';
import { getProjects } from '@/services/projects';

export default function Projects() {
  const i18n = useI18n();
  const projects = createMemo(() => getProjects(i18n.locale));

  return (
    <Container class="py-16">
      <Title>{i18n.t('projects.title')}</Title>
      <h1 class="font-heading text-title">{i18n.t('projects.title')}</h1>
      <p class="mt-4 max-w-prose text-muted">{i18n.t('projects.caption')}</p>
      <Show
        when={projects().length > 0}
        fallback={<p class="mt-10 text-muted">{i18n.t('projects.empty')}</p>}
      >
        <ul class="mt-10 grid gap-6 md:grid-cols-2">
          <For each={projects()}>
            {(project) => (
              <li class="flex">
                <ProjectCard project={project} />
              </li>
            )}
          </For>
        </ul>
      </Show>
    </Container>
  );
}
