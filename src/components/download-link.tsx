import type { ParentProps } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import {
  downloadFilename,
  downloadUrl,
  type DownloadName,
} from '@/services/download';
import { Button } from './button';

export type DownloadLinkProps = ParentProps<{
  file: DownloadName;
  class?: string;
}>;

export function DownloadLink(props: DownloadLinkProps) {
  const i18n = useI18n();

  return (
    <Button
      variant="outline"
      href={downloadUrl(props.file, i18n.locale)}
      download={downloadFilename(props.file)}
      class={props.class}
    >
      {props.children}
    </Button>
  );
}
