import { Loading, type ParentProps } from 'solid-js';

export type RouterLoadingProps = ParentProps<{}>;

export function RouterLoading(props: RouterLoadingProps) {
  return (
    <Loading fallback={<RouterLoadingFallback />}>{props.children}</Loading>
  );
}

export function RouterLoadingFallback() {
  return <p role="status">Loading…</p>;
}
