import { Title } from '@solidjs/meta';
import { useSearchParams } from '@solidjs/router';
import { createMemo, createSignal } from 'solid-js';
import { Container, ProjectSearch } from '@/components';
import { useI18n } from '@/contexts';
import { getProjects } from '@/services/projects';

function readQuery(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? '';
}

export default function Projects() {
  const i18n = useI18n();
  const [params, setParams] = useSearchParams();
  const projects = createMemo(() => getProjects(i18n.locale));
  const [query, setQuery] = createSignal(() => readQuery(params.q));

  function changeQuery(value: string) {
    setQuery(value);
    setParams({ q: value }, { replace: true });
  }

  return (
    <Container class="py-16">
      <Title>{i18n.t('projects.title')}</Title>
      <h1 class="font-heading text-title">{i18n.t('projects.title')}</h1>
      <p class="mt-4 max-w-prose text-muted">{i18n.t('projects.caption')}</p>
      <div class="mt-10">
        <ProjectSearch
          projects={projects()}
          query={query()}
          onQueryChange={changeQuery}
        />
      </div>
    </Container>
  );
}
