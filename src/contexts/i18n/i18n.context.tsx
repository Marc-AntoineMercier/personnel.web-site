import { createContext, useContext, type ParentProps } from 'solid-js';
import { createI18n } from './i18n';
import type { I18nConfig, I18nContextValue } from './i18n.types';

export const I18nContext = createContext<I18nContextValue>();

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);

  if (!context) throw new Error('useI18n must be used within an I18nProvider');

  return context;
}

export function I18nProvider(props: ParentProps<I18nConfig>) {
  return <I18nContext value={createI18n(props)}>{props.children}</I18nContext>;
}
