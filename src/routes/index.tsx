import { Title } from '@solidjs/meta';
import { LanguageSelect } from '@/components';
import { useI18n } from '@/contexts';
import { cursor } from '@/directives';

export default function Home() {
  const i18n = useI18n();

  return (
    <main class="p-8">
      <Title>{i18n.t('home.title')}</Title>
      <LanguageSelect />
      <h1 class="text-3xl font-bold">{i18n.t('home.title')}</h1>
      <p>{i18n.t('home.greeting', { name: 'Marc-Antoine' })}</p>
      <p ref={cursor({ behavior: "underline" })}>Lorem ipsum dolor sit amet consectetur adipisicing elit. Magni cum hic repellat perferendis, atque, obcaecati cupiditate quibusdam ipsa non minus ducimus commodi voluptatum asperiores maiores quia vitae placeat reiciendis? Nihil. Lorem ipsum dolor sit amet consectetur adipisicing elit.</p>
    </main>
  );
}
