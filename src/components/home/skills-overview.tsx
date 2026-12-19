import { createMemo, For, Show } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import {
  getSkillGroups,
  selectSkillHighlights,
  SKILL_LEVELS,
} from '@/services/skills';
import { Chip } from '../chip';
import { Section } from './section';
import { SkillChip } from './skill-chip';
import { SkillTile } from './skill-tile';

const SUBTITLE = 'font-heading text-subheading text-foreground';

export function SkillsOverview() {
  const i18n = useI18n();
  const groups = createMemo(() => getSkillGroups(i18n.locale));
  const highlights = createMemo(() => selectSkillHighlights(groups()));

  return (
    <Section
      id="skills"
      title={i18n.t('skills.title')}
      caption={i18n.t('skills.caption')}
    >
      <div class="flex flex-col gap-14">
        <Show when={highlights().core.length > 0}>
          <div>
            <h3 id="skills-core" class={SUBTITLE}>
              {i18n.t('skills.core.title')}
            </h3>
            <p class="mt-1 text-small text-muted">
              {i18n.t('skills.core.caption')}
            </p>
            <ul
              aria-labelledby="skills-core"
              class="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
            >
              <For each={highlights().core}>
                {(skill) => (
                  <li class="flex">
                    <SkillTile skill={skill} />
                  </li>
                )}
              </For>
            </ul>
          </div>
        </Show>
        <Show when={highlights().learning.length > 0}>
          <div class="rounded-sm border border-dashed border-muted p-6">
            <h3 id="skills-learning" class={SUBTITLE}>
              {i18n.t('skills.learning.title')}
            </h3>
            <p class="mt-1 text-small text-muted">
              {i18n.t('skills.learning.caption')}
            </p>
            <ul
              aria-labelledby="skills-learning"
              class="mt-4 flex flex-wrap gap-2"
            >
              <For each={highlights().learning}>
                {(skill) => (
                  <li>
                    <SkillChip skill={skill} />
                  </li>
                )}
              </For>
            </ul>
          </div>
        </Show>
        <div>
          <h3 id="skills-toolbox" class={SUBTITLE}>
            {i18n.t('skills.toolbox.title')}
          </h3>
          <p class="mt-1 text-small text-muted">
            {i18n.t('skills.toolbox.caption')}
          </p>
          <ul
            aria-label={i18n.t('skills.legend')}
            class="mt-5 flex flex-wrap gap-3"
          >
            <For each={SKILL_LEVELS}>
              {(level) => (
                <li>
                  <Chip variant={level}>{i18n.t(`level.${level}`)}</Chip>
                </li>
              )}
            </For>
          </ul>
          <div class="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            <For each={groups()}>
              {(group) => (
                <div class="border-t border-border pt-4">
                  <h4
                    id={`skills-category-${group.id}`}
                    class="font-heading text-body text-foreground"
                  >
                    {group.label}
                  </h4>
                  <ul
                    aria-labelledby={`skills-category-${group.id}`}
                    class="mt-3 flex flex-wrap gap-2"
                  >
                    <For each={group.skills}>
                      {(skill) => (
                        <li>
                          <SkillChip skill={skill} />
                        </li>
                      )}
                    </For>
                  </ul>
                </div>
              )}
            </For>
          </div>
        </div>
      </div>
    </Section>
  );
}
