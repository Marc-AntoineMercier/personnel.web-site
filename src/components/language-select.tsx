import { useI18n } from '@/contexts/i18n/i18n.context';
import { Select } from './select';

export function LanguageSelect() {
  const i18n = useI18n();

  return (
    <Select
      label={i18n.t('language.label')}
      value={i18n.locale}
      options={i18n.locales.map((item) => ({
        value: item.code,
        label: item.name,
      }))}
      onChange={(code) => i18n.setLocale(code)}
    />
  );
}
