import { For } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { cursor } from '@/directives';

export function LanguageSelect() {
  const i18n = useI18n();

  return (
    <select
      ref={cursor({ behavior: 'frame' })}
      aria-label={i18n.t('language.label')}
      class="rounded border border-gray-300 bg-white px-2 py-1 text-sm"
      onChange={(event) => i18n.setLocale(event.currentTarget.value)}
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
