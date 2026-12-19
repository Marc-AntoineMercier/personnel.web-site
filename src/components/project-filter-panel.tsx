import { For, Show } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { cursor } from '@/directives';
import type { ProjectFacets } from '@/services/projects';
import { hasFilter, type ToggleMode } from '@/services/search';

export type FilterToggle = (
  key: string,
  value: string,
  mode: ToggleMode,
) => void;

export type ProjectFilterPanelProps = {
  readonly id: string;
  readonly facets: ProjectFacets;
  readonly query: string;
  onToggle: FilterToggle;
};

const GROUPS = [
  { key: 'category', facet: 'categories', mode: 'merge', label: 'category' },
  { key: 'skill', facet: 'skills', mode: 'merge', label: 'skill' },
  { key: 'level', facet: 'levels', mode: 'merge', label: 'level' },
  { key: 'is', facet: 'statuses', mode: 'merge', label: 'status' },
] as const;

const TOGGLE =
  'inline-block rounded-full border border-border px-3 py-0.5 text-small transition-colors hover:border-accent aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-reduce:transition-none';

export function ProjectFilterPanel(props: ProjectFilterPanelProps) {
  const i18n = useI18n();

  return (
    <div
      id={props.id}
      class="grid gap-x-10 gap-y-6 rounded-sm border border-border bg-surface p-5 sm:grid-cols-2"
    >
      <For each={GROUPS}>
        {(group) => (
          <Show when={props.facets[group.facet].length > 0}>
            <fieldset class="min-w-0">
              <legend class="font-heading text-subheading">
                {i18n.t(`projects.search.group.${group.label}`)}
              </legend>
              <ul class="mt-3 flex flex-wrap gap-2">
                <For each={props.facets[group.facet]}>
                  {(option) => (
                    <li>
                      <button
                        type="button"
                        ref={cursor({ behavior: 'frame' })}
                        aria-pressed={
                          hasFilter(props.query, group.key, option.id)
                            ? 'true'
                            : 'false'
                        }
                        class={TOGGLE}
                        onClick={() =>
                          props.onToggle(group.key, option.id, group.mode)
                        }
                      >
                        {option.label}{' '}
                        <span class="opacity-70">{option.count}</span>
                      </button>
                    </li>
                  )}
                </For>
              </ul>
            </fieldset>
          </Show>
        )}
      </For>
    </div>
  );
}
