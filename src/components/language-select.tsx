import { For } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { cursor } from '@/directives';

export function LanguageSelect() {
  const i18n = useI18n();

  const onChange = () => (event: Event & { currentTarget: HTMLSelectElement }) => {
    i18n.setLocale(event.currentTarget.value);
  };

  return (
    <select
      ref={cursor({ behavior: 'frame' })}
      aria-label={i18n.t('language.label')}
      class="rounded border border-border bg-surface px-2 py-1 text-sm text-foreground"
      onChange={onChange()}
    >
      <For each={i18n.locales}>
        {(item) => (
          <option value={item.code} selected={item.code === i18n.locale}>
            {item.name}
          </option>
        )}
      </For>
    </select>
  );
}
