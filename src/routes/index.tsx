import { Title } from '@solidjs/meta';
import { Container } from '@/components';
import { useI18n } from '@/contexts';

export default function Home() {
  const i18n = useI18n();

  return (
    <Container class="py-16">
      <Title>{i18n.t('home.title')}</Title>
      <h1 class="font-heading text-display">{i18n.t('home.title')}</h1>
    </Container>
  );
}
