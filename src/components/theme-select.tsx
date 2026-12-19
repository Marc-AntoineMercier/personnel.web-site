import { useI18n } from '@/contexts/i18n/i18n.context';
import { useTheme } from '@/contexts/theme/theme.context';
import { Select } from './select';

export function ThemeSelect() {
  const i18n = useI18n();
  const theme = useTheme();

  return (
    <Select
      label={i18n.t('theme.label')}
      value={theme.theme}
      options={theme.themes.map((item) => ({
        value: item.id,
        label: i18n.t(`theme.names.${item.id}`),
      }))}
      onChange={(id, box) =>
        theme.setTheme(id, {
          x: box.left + box.width / 2,
          y: box.top + box.height / 2,
        })
      }
    />
  );
}
