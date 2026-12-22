import { fireEvent } from '@solidjs/testing-library';
import { createSignal, flush } from 'solid-js';
import { describe, expect, test } from 'vitest';

import { ProjectSearch } from '@/components';

import { renderApp } from '../helpers/render-app';
import { project } from '../helpers/search-fixtures';

const PROJECTS = [
  project({
    slug: 'alpha',
    title: 'Alpha',
    summary: 'Un site web',
    category: 'web',
    skills: ['solid', 'typescript'],
    featured: true,
    period: { from: '2026-01', to: '2026-03' },
  }),
  project({
    slug: 'beta',
    title: 'Bêta',
    summary: 'Une API rapide',
    category: 'api',
    skills: ['typescript', 'vitest'],
    period: { from: '2024-01', to: '2024-06' },
  }),
  project({
    slug: 'gamma',
    title: 'Gamma',
    summary: 'Un petit jeu',
    category: 'games',
    skills: ['vite'],
    period: { from: '2025-03', to: '2025-09' },
  }),
];

function renderSearch(initial = '', locale = 'fr') {
  const changes: string[] = [];

  const view = renderApp(() => {
    const [query, setQuery] = createSignal(initial);

    return (
      <ProjectSearch
        projects={PROJECTS}
        query={query()}
        onQueryChange={(value) => {
          changes.push(value);
          setQuery(value);
        }}
      />
    );
  }, locale);

  const input = view.getByRole('combobox') as HTMLInputElement;

  return { ...view, input, changes };
}

function type(input: HTMLInputElement, value: string) {
  input.focus();
  input.value = value;
  input.setSelectionRange(value.length, value.length);
  fireEvent.input(input);
  flush();
}

function press(input: HTMLInputElement, key: string) {
  fireEvent.keyDown(input, { key });
  flush();
}

function click(element: Element) {
  fireEvent.click(element);
  flush();
}

describe('<ProjectSearch /> the field', () => {
  test('is a combobox named for what it searches, showing the current query', () => {
    const { input } = renderSearch('skill:solid');

    expect(input).toHaveAccessibleName('Rechercher un projet');
    expect(input).toHaveValue('skill:solid');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).toHaveAttribute('aria-autocomplete', 'list');
  });

  test('is described by the syntax help', () => {
    const { input } = renderSearch();

    expect(input).toHaveAccessibleDescription(/category:web/);
  });

  test('reports every typed value to its owner', () => {
    const { input, changes } = renderSearch();

    type(input, 'api');

    expect(changes).toEqual(['api']);
  });

  test('does not offer a form submission on Enter', () => {
    const { input, changes } = renderSearch();

    type(input, 'api');
    changes.length = 0;
    press(input, 'Enter');

    expect(changes).toEqual([]);
  });
});

describe('<ProjectSearch /> the results', () => {
  test('lists every project and counts them when the query is empty', () => {
    const { getByRole } = renderSearch();

    expect(getByRole('link', { name: /Alpha/ })).toBeInTheDocument();
    expect(getByRole('link', { name: /Bêta/ })).toBeInTheDocument();
    expect(getByRole('link', { name: /Gamma/ })).toBeInTheDocument();
    expect(getByRole('status')).toHaveTextContent('3 projets');
    expect(getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });

  test('narrows the list and the count as the query changes', () => {
    const { input, getByRole, queryByRole } = renderSearch();

    type(input, 'skill:typescript');

    expect(getByRole('status')).toHaveTextContent('2 projets');
    expect(queryByRole('link', { name: /Gamma/ })).toBeNull();

    type(input, 'skill:typescript api');

    expect(getByRole('status')).toHaveTextContent('1 projet');
    expect(getByRole('link', { name: /Bêta/ })).toBeInTheDocument();
  });

  test('starts from the query it is given', () => {
    const { getByRole, queryByRole } = renderSearch('category:games');

    expect(getByRole('link', { name: /Gamma/ })).toBeInTheDocument();
    expect(queryByRole('link', { name: /Alpha/ })).toBeNull();
  });

  test('says why nothing is shown and how to get the projects back', () => {
    const { getByRole, queryByRole, container } = renderSearch('category:nope');

    expect(getByRole('status')).toHaveTextContent('Aucun projet');
    expect(container).toHaveTextContent('Aucun projet ne correspond à cette recherche.');
    expect(container).toHaveTextContent('Retirez un filtre ou effacez la recherche');
    expect(queryByRole('link', { name: /Alpha/ })).toBeNull();

    click(getByRole('button', { name: 'Tout effacer' }));

    expect(getByRole('link', { name: /Alpha/ })).toBeInTheDocument();
  });

  test('says there is no project at all when there is nothing to search', () => {
    const view = renderApp(() => (
      <ProjectSearch projects={[]} query="" onQueryChange={() => {}} />
    ));

    expect(view.getByRole('status')).toHaveTextContent('Aucun projet');
    expect(view.queryByText('Aucun projet ne correspond à cette recherche.')).toBeNull();
  });
});

describe('<ProjectSearch /> suggestions', () => {
  test('stays closed until a qualifier is being typed', () => {
    const { input, queryByRole } = renderSearch();

    type(input, 'api');

    expect(queryByRole('listbox')).toBeNull();
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  test('offers the qualifier that starts with the typed letters', () => {
    const { input, getByRole, getAllByRole } = renderSearch();

    type(input, 'sk');

    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveAttribute('aria-controls', getByRole('listbox').id);
    expect(getByRole('listbox')).toHaveAccessibleName('Suggestions');
    expect(getAllByRole('option').map((option) => option.textContent)).toEqual([
      'skill:compétence utilisée',
    ]);
  });

  test('moves the highlight with the arrows and wraps around', () => {
    const { input, getAllByRole } = renderSearch();

    type(input, '-');

    const options = getAllByRole('option');

    expect(options.length).toBeGreaterThan(2);
    expect(input).not.toHaveAttribute('aria-activedescendant');

    press(input, 'ArrowDown');
    expect(input).toHaveAttribute('aria-activedescendant', options[0]!.id);
    expect(options[0]).toHaveAttribute('aria-selected', 'true');

    press(input, 'ArrowDown');
    expect(input).toHaveAttribute('aria-activedescendant', options[1]!.id);
    expect(options[0]).toHaveAttribute('aria-selected', 'false');

    press(input, 'ArrowUp');
    press(input, 'ArrowUp');
    expect(input).toHaveAttribute('aria-activedescendant', options.at(-1)!.id);
  });

  test('inserts the highlighted suggestion on Enter, then offers its values', () => {
    const { input, getByRole, changes } = renderSearch();

    type(input, 'sk');
    press(input, 'ArrowDown');
    press(input, 'Enter');

    expect(input).toHaveValue('skill:');
    expect(changes.at(-1)).toBe('skill:');
    expect(getByRole('option', { name: /Solid/ })).toBeInTheDocument();
    expect(getByRole('option', { name: /TypeScript/ })).toBeInTheDocument();
  });

  test('completes a value without adding a space, so the list can go on', () => {
    const { input, changes, queryByRole } = renderSearch();

    type(input, 'skill:so');
    press(input, 'ArrowDown');
    press(input, 'Enter');

    expect(input).toHaveValue('skill:solid');
    expect(changes.at(-1)).toBe('skill:solid');
    expect(input.selectionStart).toBe('skill:solid'.length);
    expect(queryByRole('listbox')).toBeNull();
  });

  test('offers the values that are left once a comma follows the first one', () => {
    const { input, getAllByRole } = renderSearch();

    type(input, 'skill:solid,');

    const options = getAllByRole('option').map((option) => option.textContent);

    expect([...options].sort()).toEqual(['TypeScript2', 'Vite1', 'Vitest1']);

    for (let step = 0; step <= options.indexOf('Vite1'); step += 1) press(input, 'ArrowDown');
    press(input, 'Enter');

    expect(input).toHaveValue('skill:solid,vite');
  });

  test('builds a list of skills with the keyboard, then goes on with a word', () => {
    const { input, getByRole } = renderSearch();

    type(input, 'skill:so');
    press(input, 'ArrowDown');
    press(input, 'Tab');
    type(input, `${input.value},ty`);
    press(input, 'ArrowDown');
    press(input, 'Tab');
    type(input, `${input.value} site`);

    expect(input).toHaveValue('skill:solid,typescript site');
    expect(getByRole('status')).toHaveTextContent('1 projet');
  });

  test('inserts a suggestion on Tab only when one is highlighted', () => {
    const { input } = renderSearch();

    type(input, 'skill:so');
    press(input, 'Tab');
    expect(input).toHaveValue('skill:so');

    press(input, 'ArrowDown');
    press(input, 'Tab');
    expect(input).toHaveValue('skill:solid');
  });

  test('replaces only the token under the caret', () => {
    const { input } = renderSearch();

    input.focus();
    input.value = 'a skill:so b';
    input.setSelectionRange(10, 10);
    fireEvent.input(input);
    flush();
    press(input, 'ArrowDown');
    press(input, 'Enter');

    expect(input).toHaveValue('a skill:solid b');
    expect(input.selectionStart).toBe('a skill:solid'.length);
  });

  test('inserts a suggestion on click', () => {
    const { input, getByRole } = renderSearch();

    type(input, 'category:');
    click(getByRole('option', { name: /Web/ }));

    expect(input).toHaveValue('category:web');
  });

  test('closes on Escape and comes back when typing goes on', () => {
    const { input, queryByRole } = renderSearch();

    type(input, 'sk');
    press(input, 'Escape');

    expect(queryByRole('listbox')).toBeNull();
    expect(input).toHaveAttribute('aria-expanded', 'false');

    type(input, 'ski');

    expect(queryByRole('listbox')).not.toBeNull();
  });

  test('closes when the field loses the focus', () => {
    const { input, queryByRole } = renderSearch();

    type(input, 'sk');
    input.blur();
    flush();

    expect(queryByRole('listbox')).toBeNull();
  });

  test('shows how many projects each value has', () => {
    const { input, getByRole } = renderSearch();

    type(input, 'skill:type');

    expect(getByRole('option', { name: /TypeScript/ })).toHaveTextContent('2');
  });
});

describe('<ProjectSearch /> the filters panel', () => {
  test('is closed until the Filtres button is pressed', () => {
    const { getByRole, queryByRole } = renderSearch();
    const button = getByRole('button', { name: 'Filtres' });

    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(queryByRole('group', { name: 'Compétence' })).toBeNull();

    click(button);

    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(getByRole('group', { name: 'Compétence' })).toBeInTheDocument();
    expect(button).toHaveAttribute(
      'aria-controls',
      getByRole('group', { name: 'Compétence' }).closest('[id]')!.id,
    );

    click(button);

    expect(queryByRole('group', { name: 'Compétence' })).toBeNull();
  });

  test('groups the categories, the skills, the levels and the status', () => {
    const { getByRole } = renderSearch();

    click(getByRole('button', { name: 'Filtres' }));

    for (const name of ['Catégorie', 'Compétence', 'Niveau', 'Statut']) {
      expect(getByRole('group', { name })).toBeInTheDocument();
    }
  });

  test('offers only what some project has, with the count of projects', () => {
    const { getByRole, queryByRole } = renderSearch();

    click(getByRole('button', { name: 'Filtres' }));

    expect(getByRole('button', { name: /^TypeScript\s*2$/ })).toBeInTheDocument();
    expect(getByRole('button', { name: /^Vite\s*1$/ })).toBeInTheDocument();
    expect(queryByRole('button', { name: /^Tailwind CSS/ })).toBeNull();
    expect(queryByRole('button', { name: /^Bureau/ })).toBeNull();
    expect(getByRole('button', { name: /^À la une\s*1$/ })).toBeInTheDocument();
    expect(queryByRole('button', { name: /^En cours/ })).toBeNull();
  });

  test('adds and removes a skill in the field as a toggle', () => {
    const { input, getByRole } = renderSearch('api');

    click(getByRole('button', { name: 'Filtres' }));

    const solid = getByRole('button', { name: /^Solid/ });

    expect(solid).toHaveAttribute('aria-pressed', 'false');

    click(solid);

    expect(input).toHaveValue('api skill:solid');
    expect(solid).toHaveAttribute('aria-pressed', 'true');

    click(solid);

    expect(input).toHaveValue('api');
    expect(solid).toHaveAttribute('aria-pressed', 'false');
  });

  test('writes the skills chosen as one list, and the categories chosen as another', () => {
    const { input, getByRole } = renderSearch();

    click(getByRole('button', { name: 'Filtres' }));
    click(getByRole('button', { name: /^Solid/ }));
    click(getByRole('button', { name: /^TypeScript/ }));
    click(getByRole('button', { name: /^Web/ }));
    click(getByRole('button', { name: /^API/ }));

    expect(input).toHaveValue('skill:solid,typescript category:web,api');
    expect(getByRole('status')).toHaveTextContent('1 projet');
  });

  test('takes a skill out of the list and keeps the others', () => {
    const { input, getByRole } = renderSearch('skill:solid,typescript');

    click(getByRole('button', { name: 'Filtres' }));
    click(getByRole('button', { name: /^Solid/ }));

    expect(input).toHaveValue('skill:typescript');
    expect(getByRole('button', { name: /^Solid/ })).toHaveAttribute('aria-pressed', 'false');
    expect(getByRole('button', { name: /^TypeScript/ })).toHaveAttribute('aria-pressed', 'true');
  });

  test('shows as pressed what the field already says', () => {
    const { getByRole } = renderSearch('category:web,api skill:vite');

    click(getByRole('button', { name: 'Filtres' }));

    expect(getByRole('button', { name: /^Web/ })).toHaveAttribute('aria-pressed', 'true');
    expect(getByRole('button', { name: /^API/ })).toHaveAttribute('aria-pressed', 'true');
    expect(getByRole('button', { name: /^Vite\s/ })).toHaveAttribute('aria-pressed', 'true');
    expect(getByRole('button', { name: /^Solid/ })).toHaveAttribute('aria-pressed', 'false');
  });

  test('also reads skills written as repeated qualifiers', () => {
    const { input, getByRole } = renderSearch('skill:solid skill:typescript');

    click(getByRole('button', { name: 'Filtres' }));

    expect(getByRole('button', { name: /^Solid/ })).toHaveAttribute('aria-pressed', 'true');
    expect(getByRole('button', { name: /^TypeScript/ })).toHaveAttribute('aria-pressed', 'true');

    click(getByRole('button', { name: /^TypeScript/ }));

    expect(input).toHaveValue('skill:solid');
  });

  test('filters on the level of a skill and on the status', () => {
    const { input, getByRole } = renderSearch();

    click(getByRole('button', { name: 'Filtres' }));
    click(getByRole('button', { name: /^Maîtrisé/ }));
    click(getByRole('button', { name: /^À la une/ }));

    expect(input).toHaveValue('level:core is:featured');
    expect(getByRole('status')).toHaveTextContent('1 projet');
  });
});

describe('<ProjectSearch /> the active filters', () => {
  test('shows no list when the query has only words', () => {
    const { queryByRole } = renderSearch('api rapide');

    expect(queryByRole('list', { name: 'Filtres actifs' })).toBeNull();
    expect(queryByRole('button', { name: 'Tout effacer' })).not.toBeNull();
  });

  test('shows each qualifier as a chip that can be removed', () => {
    const { input, getByRole } = renderSearch('rapide skill:typescript -category:web');

    const list = getByRole('list', { name: 'Filtres actifs' });

    expect(list).toHaveTextContent('skill:typescript');
    expect(list).toHaveTextContent('-category:web');
    expect(list).not.toHaveTextContent('rapide');

    click(getByRole('button', { name: 'Retirer le filtre skill:typescript' }));

    expect(input).toHaveValue('rapide -category:web');
    expect(getByRole('list', { name: 'Filtres actifs' })).not.toHaveTextContent(
      'skill:typescript',
    );
  });

  test('shows each skill of a list as its own chip and removes them one by one', () => {
    const { input, getByRole, queryByRole } = renderSearch('skill:solid,typescript rapide');

    const list = getByRole('list', { name: 'Filtres actifs' });

    expect(list).toHaveTextContent('skill:solid');
    expect(list).toHaveTextContent('skill:typescript');
    expect(queryByRole('button', { name: 'Retirer le filtre skill:solid,typescript' })).toBeNull();

    click(getByRole('button', { name: 'Retirer le filtre skill:solid' }));

    expect(input).toHaveValue('skill:typescript rapide');

    click(getByRole('button', { name: 'Retirer le filtre skill:typescript' }));

    expect(input).toHaveValue('rapide');
  });

  test('shows a list of alternatives as a single chip', () => {
    const { input, getByRole, queryByRole } = renderSearch('category:web,api');

    expect(queryByRole('button', { name: 'Retirer le filtre category:web' })).toBeNull();

    click(getByRole('button', { name: 'Retirer le filtre category:web,api' }));

    expect(input).toHaveValue('');
  });

  test('shows the alternatives of every qualifier as one chip, and the statuses one by one', () => {
    const { getByRole, queryByRole } = renderSearch(
      'level:core,learning year:2024,2026 is:featured,ongoing',
    );

    expect(
      getByRole('button', { name: 'Retirer le filtre level:core,learning' }),
    ).toBeInTheDocument();
    expect(
      getByRole('button', { name: 'Retirer le filtre year:2024,2026' }),
    ).toBeInTheDocument();
    expect(
      getByRole('button', { name: 'Retirer le filtre is:featured' }),
    ).toBeInTheDocument();
    expect(
      getByRole('button', { name: 'Retirer le filtre is:ongoing' }),
    ).toBeInTheDocument();
    expect(
      queryByRole('button', { name: 'Retirer le filtre is:featured,ongoing' }),
    ).toBeNull();
  });

  test('shows each value of an excluded list as its own chip', () => {
    const { input, getByRole } = renderSearch('-category:web,api');

    click(getByRole('button', { name: 'Retirer le filtre -category:web' }));

    expect(input).toHaveValue('-category:api');
  });

  test('shows a quoted value of a list with its quotes', () => {
    const { getByRole } = renderSearch('skill:solid,"tailwind css"');

    expect(
      getByRole('button', { name: 'Retirer le filtre skill:"tailwind css"' }),
    ).toBeInTheDocument();
  });

  test('shows a quoted qualifier whole', () => {
    const { getByRole } = renderSearch('skill:"tailwind css"');

    expect(
      getByRole('button', { name: 'Retirer le filtre skill:"tailwind css"' }),
    ).toBeInTheDocument();
  });

  test('clears everything on "Tout effacer", which is there only when there is a query', () => {
    const { input, getByRole, queryByRole } = renderSearch();

    expect(queryByRole('button', { name: 'Tout effacer' })).toBeNull();

    type(input, 'skill:solid api');

    click(getByRole('button', { name: 'Tout effacer' }));

    expect(input).toHaveValue('');
    expect(queryByRole('button', { name: 'Tout effacer' })).toBeNull();
    expect(getByRole('status')).toHaveTextContent('3 projets');
  });
});

describe('<ProjectSearch /> in English', () => {
  test('speaks the language of the site', () => {
    const { input, getByRole } = renderSearch('', 'en');

    expect(input).toHaveAccessibleName('Search projects');
    expect(getByRole('button', { name: 'Filters' })).toBeInTheDocument();
    expect(getByRole('status')).toHaveTextContent('3 projects');

    type(input, 'category:web');

    expect(getByRole('status')).toHaveTextContent('1 project');
    expect(getByRole('button', { name: 'Clear all' })).toBeInTheDocument();
  });

  test('says nothing matches in English', () => {
    const { container } = renderSearch('category:nope', 'en');

    expect(container).toHaveTextContent('No project matches this search.');
  });
});
