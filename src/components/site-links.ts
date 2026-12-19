import { createMemo } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { paths } from '@/router';

export function useSiteLinks() {
  const i18n = useI18n();

  return createMemo(() => [
    { href: `${paths()}#projects`, label: i18n.t('nav.projects') },
    { href: `${paths()}#skills`, label: i18n.t('nav.skills') },
    { href: `${paths()}#about`, label: i18n.t('nav.about') },
    { href: paths.blog(), label: i18n.t('nav.blog') },
    { href: `${paths()}#contact`, label: i18n.t('nav.contact') },
  ]);
}
