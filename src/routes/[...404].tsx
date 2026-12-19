import { Title } from '@solidjs/meta';
import type { RouteDefinition } from '@solidjs/router';
import { httpStatus } from '@solidjs/web';
import { Container } from '@/components';
import { useI18n } from '@/contexts/i18n/i18n.context';

export const route = {
  preload: () => httpStatus(404),
} satisfies RouteDefinition;

export default function NotFound() {
  const i18n = useI18n();

  return (
    <Container class="py-16">
      <Title>{i18n.t('notFound.title')}</Title>
      <h1 class="font-heading text-title">{i18n.t('notFound.title')}</h1>
    </Container>
  );
}
