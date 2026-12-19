import { createMemo, For } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { getProfile } from '@/services/profile/profile';
import { Container } from './container';
import { TextLink } from './text-link';

export function SiteFooter() {
  const i18n = useI18n();
  const profile = createMemo(() => getProfile(i18n.locale));

  return (
    <footer class="mt-24 border-t border-border py-10 text-small text-muted">
      <Container class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-4">
        <p>
          {i18n.t('footer.copyright', {
            year: new Date().getFullYear(),
            name: profile().name,
          })}
        </p>
        <ul
          aria-label={i18n.t('footer.elsewhere')}
          class="flex flex-wrap gap-x-6 gap-y-2"
        >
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
            <TextLink href={`mailto:${profile().contact.email}`}>
              {profile().contact.email}
            </TextLink>
          </li>
        </ul>
      </Container>
    </footer>
  );
}
