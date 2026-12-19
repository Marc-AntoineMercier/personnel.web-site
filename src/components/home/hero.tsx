import { createMemo } from 'solid-js';
import { useI18n } from '@/contexts/i18n/i18n.context';
import { getProfile } from '@/services/profile/profile';
import { Button } from '../button';
import { Container } from '../container';
import { DownloadLink } from '../download-link';

export function Hero() {
  const i18n = useI18n();
  const profile = createMemo(() => getProfile(i18n.locale));

  return (
    <section>
      <Container class="pt-20 pb-20 md:pt-32 md:pb-28">
        <h1 class="font-heading text-display text-foreground">
          {profile().name}
        </h1>
        <p class="mt-5 text-subheading text-muted">
          {profile().roles.join(', ')}
        </p>
        <p class="mt-10 max-w-prose text-subheading text-foreground">
          {profile().headline}
        </p>
        <div class="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button href="#contact">{i18n.t('hero.contact')}</Button>
          <DownloadLink file="cv">{i18n.t('hero.cv')}</DownloadLink>
          <p class="flex items-center gap-2 text-small text-muted">
            <span
              aria-hidden="true"
              class={[
                'size-2 rounded-full',
                profile().availability.open ? 'bg-success' : 'bg-muted',
              ]}
            />
            {profile().availability.label}
          </p>
        </div>
      </Container>
    </section>
  );
}
