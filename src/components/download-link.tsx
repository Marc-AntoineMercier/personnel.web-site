import type { ParentProps } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { cursor } from '@/directives';
import {
  downloadFilename,
  downloadUrl,
  type DownloadName,
} from '@/services/download';

export type DownloadLinkProps = ParentProps<{
  file: DownloadName;
  class?: string;
}>;

export function DownloadLink(props: DownloadLinkProps) {
  const i18n = useI18n();

  return (
    <a
      ref={cursor({ behavior: 'frame' })}
      href={downloadUrl(props.file, i18n.locale)}
      download={downloadFilename(props.file)}
      class={[
        'inline-flex items-center gap-2 rounded border border-border bg-surface px-3 py-1 text-sm text-foreground',
        props.class,
      ]}
    >
      {props.children}
    </a>
  );
}
