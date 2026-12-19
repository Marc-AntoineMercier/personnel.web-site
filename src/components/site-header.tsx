import { createMemo, For } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { cursor } from '@/directives';
import { paths } from '@/router';
import { getProfile } from '@/services/profile/profile';
import { Container } from './container';
import { LanguageSelect } from './language-select';
import { ThemeSelect } from './theme-select';

const LINK =
  'text-small text-muted transition-colors hover:text-foreground motion-reduce:transition-none';

export function SiteHeader() {
  const i18n = useI18n();
  const profile = createMemo(() => getProfile(i18n.locale));

  const links = createMemo(() => [
    { href: `${paths()}#projects`, label: i18n.t('nav.projects') },
    { href: `${paths()}#skills`, label: i18n.t('nav.skills') },
    { href: `${paths()}#about`, label: i18n.t('nav.about') },
    { href: paths.blog(), label: i18n.t('nav.blog') },
    { href: `${paths()}#contact`, label: i18n.t('nav.contact') },
  ]);

  return (
    <header class="border-b border-border">
      <Container class="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-4">
        <a
          href={paths()}
          ref={cursor({ behavior: 'underline' })}
          class="font-heading text-subheading text-foreground"
        >
          {profile().name}
        </a>
        <nav
          aria-label={i18n.t('nav.label')}
          class="order-last flex w-full flex-wrap gap-x-6 gap-y-1 md:order-none md:w-auto"
        >
          <For each={links()}>
            {(link) => (
              <a
                href={link.href}
                ref={cursor({ behavior: 'underline' })}
                class={LINK}
              >
                {link.label}
              </a>
            )}
          </For>
        </nav>
        <div class="flex gap-2">
          <ThemeSelect />
          <LanguageSelect />
        </div>
      </Container>
    </header>
  );
}
