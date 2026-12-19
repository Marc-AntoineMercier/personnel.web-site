import { Title } from '@solidjs/meta';
import { LanguageSelect, ThemeSelect } from '@/components';
import { useI18n } from '@/contexts';
import { cursor } from '@/directives';
import { paths } from '@/router';

export default function Home() {
  const i18n = useI18n();

  return (
    <main class="p-8">
      <Title>{i18n.t('home.title')}</Title>
      <div class="flex gap-2">
        <LanguageSelect />
        <ThemeSelect />
      </div>
      <a href={paths.blog} ref={cursor({ behavior: 'underline' })}>
        {i18n.t('blog.title')}
      </a>
      <h1 class="text-3xl font-bold">{i18n.t('home.title')}</h1>
      <p>{i18n.t('home.greeting', { name: 'Marc-Antoine' })}</p>
      <p ref={cursor({ behavior: "underline" })}>Lorem ipsum dolor sit amet consectetur adipisicing elit. Magni cum hic repellat perferendis, atque, obcaecati cupiditate quibusdam ipsa non minus ducimus commodi voluptatum asperiores maiores quia vitae placeat reiciendis? Nihil. Lorem ipsum dolor sit amet consectetur adipisicing elit.</p>
    </main>
  );
}
