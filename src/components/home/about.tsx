import { createMemo, For, Show } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { getProfile, getStats } from '@/services/profile/profile';
import { Section } from './section';

export function About() {
  const i18n = useI18n();
  const profile = createMemo(() => getProfile(i18n.locale));

  const stats = createMemo(() => {
    const { projects, yearsOfPractice, skillsLearning } = getStats();

    return [
      { label: i18n.t('about.stats.projects'), value: projects },
      { label: i18n.t('about.stats.years'), value: yearsOfPractice },
      { label: i18n.t('about.stats.learning'), value: skillsLearning },
    ].filter((stat) => stat.value > 0);
  });

  return (
    <Section id="about" title={i18n.t('about.title')}>
      <div class="flex max-w-prose flex-col gap-4">
        <For each={profile().bio}>{(paragraph) => <p>{paragraph}</p>}</For>
      </div>
      <Show when={profile().quote}>
        {(quote) => (
          <blockquote class="mt-8 max-w-prose border-l-[3px] border-accent pl-5 font-heading text-subheading">
            {quote()}
          </blockquote>
        )}
      </Show>
      <Show when={stats().length > 0}>
        <dl class="mt-10 grid gap-6 sm:grid-cols-3">
          <For each={stats()}>
            {(stat) => (
              <div class="flex flex-col-reverse justify-end">
                <dt class="text-small text-muted">{stat.label}</dt>
                <dd class="font-heading text-title text-foreground">
                  {stat.value}
                </dd>
              </div>
            )}
          </For>
        </dl>
      </Show>
    </Section>
  );
}
