import ArrowUp from '@lucide/solid/icons/arrow-up';
import { createMemo, For } from 'solid-js';
import { SITE } from '@/content/site';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { cursor } from '@/directives';
import { downloadFilename, downloadUrl } from '@/services/download';
import { getProfile } from '@/services/profile/profile';
import { Container } from './container';
import { useSiteLinks } from './site-links';
import { TextLink } from './text-link';

const TITLE = 'font-heading text-body text-foreground';

const NAV_LINK =
  'transition-colors hover:text-foreground motion-reduce:transition-none';

export function SiteFooter() {
  const i18n = useI18n();
  const profile = createMemo(() => getProfile(i18n.locale));
  const links = useSiteLinks();

  return (
    <footer class="mt-24 border-t border-border py-12 text-small text-muted">
      <Container>
        <div class="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.2fr_1.5fr]">
          <div>
            <p class="font-heading text-subheading text-foreground">
              {profile().name}
            </p>
            <p class="mt-2">{profile().roles.join(', ')}</p>
          </div>
          <nav aria-label={i18n.t('footer.browse')}>
            <h2 class={TITLE}>{i18n.t('footer.browse')}</h2>
            <ul class="mt-3 flex flex-col gap-2">
              <For each={links()}>
                {(link) => (
                  <li>
                    <a
                      href={link.href}
                      ref={cursor({ behavior: 'underline' })}
                      class={NAV_LINK}
                    >
                      {link.label}
                    </a>
                  </li>
                )}
              </For>
            </ul>
          </nav>
          <div>
            <h2 class={TITLE}>{i18n.t('footer.contact')}</h2>
            <ul class="mt-3 flex flex-col gap-2">
              <li>
                <TextLink href={`mailto:${profile().contact.email}`}>
                  {profile().contact.email}
                </TextLink>
              </li>
              <For each={profile().contact.channels}>
                {(channel) => (
                  <li>
                    <TextLink href={channel.href} external>
                      {channel.label}
                    </TextLink>
                  </li>
                )}
              </For>
              <li>
                <TextLink
                  href={downloadUrl('cv', i18n.locale)}
                  download={downloadFilename('cv')}
                >
                  {i18n.t('hero.cv')}
                </TextLink>
              </li>
            </ul>
          </div>
          <div>
            <h2 class={TITLE}>{i18n.t('footer.site')}</h2>
            <p class="mt-3 max-w-prose">{i18n.t('footer.built')}</p>
            <p class="mt-2">
              <TextLink href={SITE.repository} external>
                {i18n.t('footer.source')}
              </TextLink>
            </p>
          </div>
        </div>
        <div class="mt-12 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-t border-border pt-6">
          <p>
            {i18n.t('footer.copyright', {
              year: new Date().getFullYear(),
              name: profile().name,
            })}
          </p>
          <button
            type="button"
            ref={cursor({ behavior: 'underline' })}
            class="inline-flex items-center gap-1.5 transition-colors hover:text-foreground motion-reduce:transition-none"
            onClick={() => window.scrollTo({ top: 0 })}
          >
            <ArrowUp class="size-4" aria-hidden="true" />
            {i18n.t('footer.top')}
          </button>
        </div>
      </Container>
    </footer>
  );
}
