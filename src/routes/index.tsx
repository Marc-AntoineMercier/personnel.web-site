import { Title } from '@solidjs/meta';
import { LanguageSelect } from '@/components';
import { useI18n } from '@/contexts';

export default function Home() {
  const i18n = useI18n();

  return (
    <main class="p-8">
      <Title>{i18n.t('home.title')}</Title>
      <LanguageSelect />
      <h1 class="text-3xl font-bold">{i18n.t('home.title')}</h1>
      <p>{i18n.t('home.greeting', { name: 'Marc-Antoine' })}</p>
    </main>
  );
}
