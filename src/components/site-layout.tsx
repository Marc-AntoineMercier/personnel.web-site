import type { ParentProps } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

export function SiteLayout(props: ParentProps) {
  const i18n = useI18n();

  return (
    <div class="flex min-h-dvh flex-col">
      <a
        href="#main"
        class="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-sm focus:bg-foreground focus:px-4 focus:py-2 focus:text-small focus:text-background"
      >
        {i18n.t('site.skip')}
      </a>
      <SiteHeader />
      <main id="main" tabindex="-1" class="flex-1 outline-none">
        {props.children}
      </main>
      <SiteFooter />
    </div>
  );
}
