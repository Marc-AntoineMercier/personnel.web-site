import { createMemo, For } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { useToast } from '@/contexts/toast/toast.context';
import { getProfile } from '@/services/profile/profile';
import { Button } from '../button';
import { TextLink } from '../text-link';
import { Section } from './section';

export function Contact() {
  const i18n = useI18n();
  const toast = useToast();
  const profile = createMemo(() => getProfile(i18n.locale));

  async function copy() {
    try {
      await navigator.clipboard.writeText(profile().contact.email);
      toast.success(i18n.t('contact.copied'));
    } catch {
      toast.error(i18n.t('contact.copyFailed'));
    }
  }

  return (
    <Section
      id="contact"
      title={i18n.t('contact.title')}
      caption={i18n.t('contact.caption')}
    >
      <p class="font-heading text-heading text-foreground">
        <TextLink href={`mailto:${profile().contact.email}`}>
          {profile().contact.email}
        </TextLink>
      </p>
      <div class="mt-8 flex flex-wrap gap-4">
        <Button href={`mailto:${profile().contact.email}`}>
          {i18n.t('contact.email')}
        </Button>
        <Button variant="outline" onClick={copy}>
          {i18n.t('contact.copy')}
        </Button>
      </div>
      <ul
        aria-label={i18n.t('contact.elsewhere')}
        class="mt-10 flex flex-wrap gap-x-6 gap-y-2"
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
      </ul>
    </Section>
  );
}
