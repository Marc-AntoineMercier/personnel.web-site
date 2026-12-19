import Search from '@lucide/solid/icons/search';
import SlidersHorizontal from '@lucide/solid/icons/sliders-horizontal';
import X from '@lucide/solid/icons/x';
import { createMemo, createSignal, For, Show } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { cursor } from '@/directives';
import {
  getSearchContext,
  isConjunctive,
  projectFacets,
  SEARCH_KEYS,
  searchProjects,
  suggestTokens,
  type Project,
  type Suggestion,
} from '@/services/projects';
import {
  parseQuery,
  quoteIfNeeded,
  removeToken,
  removeValue,
  toggleFilter,
  tokenize,
  type QueryToken,
  type ToggleMode,
} from '@/services/search';
import { Button } from './button';
import { ProjectCard } from './project-card';
import { ProjectFilterPanel } from './project-filter-panel';

export type ProjectSearchProps = {
  readonly projects: readonly Project[];
  readonly query: string;
  onQueryChange(query: string): void;
};

type Chip = {
  readonly label: string;
  readonly token: QueryToken;
  readonly value?: string;
};

const SUGGESTIONS_ID = 'project-search-suggestions';
const FILTERS_ID = 'project-search-filters';
const HELP_ID = 'project-search-help';
const ACTIVE_KEYS: readonly string[] = [
  'ArrowDown',
  'ArrowUp',
  'Enter',
  'Escape',
  'Tab',
];

function optionId(index: number) {
  return `project-search-option-${index}`;
}

export function ProjectSearch(props: ProjectSearchProps) {
  const i18n = useI18n();
  const now = new Date();
  let input!: HTMLInputElement;
  const textCursor = cursor({ behavior: 'text' });

  const [focused, setFocused] = createSignal(false);
  const [dismissed, setDismissed] = createSignal(false);
  const [caret, setCaret] = createSignal(0);
  const [highlight, setHighlight] = createSignal(-1);
  const [filtersOpen, setFiltersOpen] = createSignal(false);

  const context = createMemo(() => getSearchContext(i18n.locale));
  const facets = createMemo(() =>
    projectFacets(
      props.projects,
      context(),
      {
        levels: {
          core: i18n.t('level.core'),
          practiced: i18n.t('level.practiced'),
          learning: i18n.t('level.learning'),
        },
        statuses: {
          featured: i18n.t('projects.search.status.featured'),
          ongoing: i18n.t('projects.search.status.ongoing'),
        },
      },
      now,
    ),
  );
  const results = createMemo(() =>
    searchProjects(props.projects, props.query, context(), now),
  );
  const suggestions = createMemo(() =>
    suggestTokens(props.query, caret(), facets()),
  );
  const chips = createMemo(() =>
    tokenize(props.query).flatMap((token): readonly Chip[] => {
      const filter = parseQuery(token.text, SEARCH_KEYS).filters[0];

      if (filter === undefined) return [];

      if (filter.values.length < 2 || !isConjunctive(filter)) {
        return [{ label: token.text, token }];
      }

      const prefix = `${filter.negated ? '-' : ''}${filter.key}:`;

      return filter.values.map((value) => ({
        label: prefix + quoteIfNeeded(value),
        token,
        value,
      }));
    }),
  );

  const items = () => suggestions().items;
  const open = () => focused() && !dismissed() && items().length > 0;
  const active = () =>
    open() && highlight() < items().length ? highlight() : -1;

  const count = () => {
    const total = results().length;

    if (total === 0) return i18n.t('projects.search.count.none');
    if (total === 1) return i18n.t('projects.search.count.one');

    return i18n.t('projects.search.count.other', { count: total });
  };

  function syncCaret() {
    setCaret(input.selectionStart ?? input.value.length);
  }

  function accept(suggestion: Suggestion) {
    const { start, end } = suggestions();
    const before = props.query.slice(0, start);
    const after = props.query.slice(end);
    const next = before + suggestion.token + after;
    const position = before.length + suggestion.token.length;

    input.value = next;
    input.setSelectionRange(position, position);
    setCaret(position);
    setHighlight(-1);
    setDismissed(false);
    props.onQueryChange(next);
  }

  function move(step: 1 | -1) {
    const total = items().length;
    const from = active();

    setDismissed(false);
    setHighlight(
      from === -1
        ? step === 1
          ? 0
          : total - 1
        : (from + step + total) % total,
    );
  }

  function onInput() {
    setDismissed(false);
    setHighlight(-1);
    syncCaret();
    props.onQueryChange(input.value);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (items().length === 0) return;

      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
      return;
    }

    if (!open()) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      setDismissed(true);
      setHighlight(-1);
      return;
    }

    const chosen = items()[active()];

    if ((event.key === 'Enter' || event.key === 'Tab') && chosen) {
      event.preventDefault();
      accept(chosen);
    }
  }

  function onKeyUp(event: KeyboardEvent) {
    if (ACTIVE_KEYS.includes(event.key)) return;

    setHighlight(-1);
    syncCaret();
  }

  function toggle(key: string, value: string, mode: ToggleMode) {
    props.onQueryChange(toggleFilter(props.query, key, value, mode));
  }

  function removeChip(chip: Chip) {
    props.onQueryChange(
      chip.value === undefined
        ? removeToken(props.query, chip.token)
        : removeValue(props.query, chip.token, chip.value),
    );
  }

  function clear() {
    props.onQueryChange('');
    input.focus();
  }

  return (
    <div>
      <div class="flex flex-col gap-3 sm:flex-row">
        <div class="relative min-w-0 flex-1">
          <div class="flex items-center gap-3 rounded-sm border border-foreground bg-surface px-4 focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-accent">
            <Search class="size-5 shrink-0 text-muted" aria-hidden="true" />
            <input
              ref={(element: HTMLInputElement) => {
                input = element;
                textCursor(element);
              }}
              type="text"
              role="combobox"
              aria-label={i18n.t('projects.search.label')}
              aria-describedby={HELP_ID}
              aria-autocomplete="list"
              aria-expanded={open() ? 'true' : 'false'}
              aria-controls={open() ? SUGGESTIONS_ID : undefined}
              aria-activedescendant={
                active() === -1 ? undefined : optionId(active())
              }
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
              placeholder={i18n.t('projects.search.placeholder')}
              value={props.query}
              class="min-w-0 flex-1 bg-transparent py-4 font-heading text-subheading outline-none placeholder:text-muted"
              onInput={onInput}
              onKeyDown={onKeyDown}
              onKeyUp={onKeyUp}
              onClick={syncCaret}
              onFocus={() => {
                setFocused(true);
                syncCaret();
              }}
              onBlur={() => {
                setFocused(false);
                setHighlight(-1);
              }}
            />
          </div>
          <Show when={open()}>
            <ul
              id={SUGGESTIONS_ID}
              role="listbox"
              aria-label={i18n.t('projects.search.suggestions')}
              class="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-sm border border-foreground bg-surface"
              onMouseDown={(event) => event.preventDefault()}
            >
              <For each={items()}>
                {(suggestion, index) => (
                  <li
                    id={optionId(index())}
                    role="option"
                    aria-selected={active() === index() ? 'true' : 'false'}
                    class="group flex cursor-pointer items-baseline justify-between gap-4 px-4 py-2.5 text-small hover:bg-border/40 aria-selected:bg-foreground aria-selected:text-background"
                    onClick={() => accept(suggestion)}
                  >
                    <span class="font-medium">{suggestion.label}</span>
                    <span class="text-muted group-aria-selected:text-background">
                      {suggestion.value === undefined
                        ? i18n.t(`projects.search.keys.${suggestion.key}`)
                        : suggestion.count}
                    </span>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </div>
        <Button
          variant="outline"
          class="self-stretch sm:self-auto"
          onClick={() => setFiltersOpen(!filtersOpen())}
          aria-expanded={filtersOpen() ? 'true' : 'false'}
          aria-controls={filtersOpen() ? FILTERS_ID : undefined}
        >
          <SlidersHorizontal class="size-4" aria-hidden="true" />
          {i18n.t('projects.search.filters')}
        </Button>
      </div>
      <p id={HELP_ID} class="mt-3 max-w-prose text-small text-muted">
        {i18n.t('projects.search.help')}
      </p>
      <Show when={filtersOpen()}>
        <div class="mt-5">
          <ProjectFilterPanel
            id={FILTERS_ID}
            facets={facets()}
            query={props.query}
            onToggle={toggle}
          />
        </div>
      </Show>
      <Show when={props.query.trim() !== ''}>
        <div class="mt-5 flex flex-wrap items-center gap-3">
          <Show when={chips().length > 0}>
            <ul
              aria-label={i18n.t('projects.search.active')}
              class="flex flex-wrap gap-2"
            >
              <For each={chips()}>
                {(chip) => (
                  <li class="inline-flex items-center rounded-full border border-foreground bg-surface pl-3 text-small">
                    <span>{chip.label}</span>
                    <button
                      type="button"
                      ref={cursor({ behavior: 'frame' })}
                      aria-label={i18n.t('projects.search.remove', {
                        filter: chip.label,
                      })}
                      class="rounded-full p-1.5 transition-colors hover:text-accent motion-reduce:transition-none"
                      onClick={() => removeChip(chip)}
                    >
                      <X class="size-4" aria-hidden="true" />
                    </button>
                  </li>
                )}
              </For>
            </ul>
          </Show>
          <button
            type="button"
            ref={cursor({ behavior: 'frame' })}
            class="rounded-sm px-2 py-1 text-small text-muted underline decoration-accent underline-offset-4 transition-colors hover:text-foreground motion-reduce:transition-none"
            onClick={clear}
          >
            {i18n.t('projects.search.clear')}
          </button>
        </div>
      </Show>
      <p
        role="status"
        aria-live="polite"
        class="mt-8 text-small text-muted"
      >
        {count()}
      </p>
      <Show
        when={results().length > 0}
        fallback={
          <div class="mt-6">
            <Show
              when={props.projects.length > 0}
              fallback={<p class="text-muted">{i18n.t('projects.empty')}</p>}
            >
              <p class="font-heading text-subheading">
                {i18n.t('projects.search.empty')}
              </p>
              <p class="mt-2 max-w-prose text-muted">
                {i18n.t('projects.search.emptyHint')}
              </p>
            </Show>
          </div>
        }
      >
        <ul class="mt-6 grid gap-6 md:grid-cols-2">
          <For each={results()}>
            {(project) => (
              <li class="flex">
                <ProjectCard project={project} />
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}
