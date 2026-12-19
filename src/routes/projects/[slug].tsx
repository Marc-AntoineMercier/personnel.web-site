import { Title } from '@solidjs/meta';
import { useParams } from '@solidjs/router';
import { createMemo, For, Show } from 'solid-js';
import { Chip, Container, TextLink } from '@/components';
import { useI18n } from '@/contexts';
import { cursor } from '@/directives';
import { paths } from '@/router';
import {
  formatProjectPeriod,
  getProject,
  getProjectCategoryLabel,
} from '@/services/projects';
import { getSkillIcon, getSkillName } from '@/services/skills';

export default function ProjectPage() {
  const i18n = useI18n();
  const params = useParams();
  const project = createMemo(() => getProject(params.slug ?? '', i18n.locale));

  return (
    <Container class="py-16">
      <a
        href={paths.projects()}
        ref={cursor({ behavior: 'underline' })}
        class="text-small text-muted hover:text-foreground"
      >
        {i18n.t('projects.back')}
      </a>
      <Show
        when={project()}
        fallback={
          <>
            <Title>{i18n.t('projects.notFound')}</Title>
            <h1 class="mt-8 font-heading text-title">
              {i18n.t('projects.notFound')}
            </h1>
          </>
        }
      >
        {(current) => (
          <article class="mt-10 max-w-3xl">
            <Title>{current().title}</Title>
            <h1 class="font-heading text-title">{current().title}</h1>
            <p class="mt-4 text-subheading text-muted">{current().summary}</p>
            <dl class="mt-10 grid gap-x-8 gap-y-4 border-y border-border py-6 sm:grid-cols-[8rem_1fr]">
              <Show when={current().role}>
                {(role) => (
                  <>
                    <dt class="text-muted">{i18n.t('projects.role')}</dt>
                    <dd>{role()}</dd>
                  </>
                )}
              </Show>
              <dt class="text-muted">{i18n.t('projects.period')}</dt>
              <dd>
                {formatProjectPeriod(
                  current().period,
                  i18n.locale,
                  i18n.t('projects.ongoing'),
                )}
              </dd>
              <dt class="text-muted">{i18n.t('projects.category')}</dt>
              <dd>{getProjectCategoryLabel(current().category, i18n.locale)}</dd>
              <dt class="text-muted">{i18n.t('projects.skills')}</dt>
              <dd>
                <ul class="flex flex-wrap gap-2">
                  <For each={current().skills}>
                    {(skill) => (
                      <li>
                        <a
                          href={paths.projects({ q: `skill:${skill}` })}
                          ref={cursor({ behavior: 'frame' })}
                          class="inline-flex rounded-full"
                        >
                          <Chip icon={getSkillIcon(skill)}>{getSkillName(skill)}</Chip>
                        </a>
                      </li>
                    )}
                  </For>
                </ul>
              </dd>
              <Show when={current().links.length > 0}>
                <dt class="text-muted">{i18n.t('projects.links')}</dt>
                <dd>
                  <ul class="flex flex-col gap-1">
                    <For each={current().links}>
                      {(link) => (
                        <li>
                          <TextLink href={link.href} external>
                            {link.label}
                          </TextLink>
                        </li>
                      )}
                    </For>
                  </ul>
                </dd>
              </Show>
            </dl>
            <Show when={current().details}>
              {(details) => (
                <div class="prose mt-10 max-w-none">
                  <For each={details()}>{(paragraph) => <p>{paragraph}</p>}</For>
                </div>
              )}
            </Show>
          </article>
        )}
      </Show>
    </Container>
  );
}
