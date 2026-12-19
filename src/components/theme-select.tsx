import { For } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { isTheme } from '@/contexts/theme/theme.registry';
import { useTheme } from '@/contexts/theme/theme.context';
import { cursor } from '@/directives';

export function ThemeSelect() {
  const i18n = useI18n();
  const theme = useTheme();

  const onChange = () => (event: Event & { currentTarget: HTMLSelectElement }) => {
    const next = event.currentTarget.value;
    if (!isTheme(next)) return;
    const box = event.currentTarget.getBoundingClientRect();
    theme.setTheme(next, {
      x: box.left + box.width / 2,
      y: box.top + box.height / 2,
    });
  };

  return (
    <select
      ref={cursor({ behavior: 'frame' })}
      aria-label={i18n.t('theme.label')}
      class="rounded border border-border bg-surface px-2 py-1 text-sm text-foreground"
      onChange={onChange()}
    >
      <For each={theme.themes}>
        {(item) => (
          <option value={item.id} selected={item.id === theme.theme}>
            {item.name}
          </option>
        )}
      </For>
    </select>
  );
}
