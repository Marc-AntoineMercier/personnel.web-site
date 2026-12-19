import { createMemo, For, Show } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { cursor } from '@/directives';
import { paths } from '@/router';
import { getSkillGroups, SKILL_LEVELS } from '@/services/skills';
import { Chip } from '../chip';
import { Section } from './section';

export function SkillsOverview() {
  const i18n = useI18n();
  const groups = createMemo(() => getSkillGroups(i18n.locale));

  return (
    <Section
      id="skills"
      title={i18n.t('skills.title')}
      caption={i18n.t('skills.caption')}
    >
      <ul
        aria-label={i18n.t('skills.legend')}
        class="mb-10 flex flex-wrap gap-3"
      >
        <For each={SKILL_LEVELS}>
          {(level) => (
            <li>
              <Chip variant={level}>{i18n.t(`level.${level}`)}</Chip>
            </li>
          )}
        </For>
      </ul>
      <div class="grid gap-x-10 gap-y-10 sm:grid-cols-2">
        <For each={groups()}>
          {(group) => (
            <div>
              <h3 class="font-heading text-subheading">{group.label}</h3>
              <ul class="mt-3 flex flex-wrap gap-2">
                <For each={group.skills}>
                  {(skill) => (
                    <li>
                      <Show
                        when={skill.projectCount > 0}
                        fallback={<Chip variant={skill.level}>{skill.name}</Chip>}
                      >
                        <a
                          href={paths.projects({ q: `skill:${skill.id}` })}
                          title={i18n.t('skills.seeProjects', {
                            name: skill.name,
                          })}
                          ref={cursor({ behavior: 'frame' })}
                          class="rounded-full"
                        >
                          <Chip variant={skill.level}>{skill.name}</Chip>
                        </a>
                      </Show>
                    </li>
                  )}
                </For>
              </ul>
            </div>
          )}
        </For>
      </div>
    </Section>
  );
}
