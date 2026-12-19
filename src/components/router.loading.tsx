import { Loading, type ParentProps } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';

export type RouterLoadingProps = ParentProps<{}>;

export function RouterLoading(props: RouterLoadingProps) {
  return (
    <Loading fallback={<RouterLoadingFallback />}>{props.children}</Loading>
  );
}

export function RouterLoadingFallback() {
  const i18n = useI18n();

  return <p role="status">{i18n.t('site.loading')}</p>;
}
