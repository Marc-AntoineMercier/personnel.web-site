import { Title } from '@solidjs/meta';
import { createMemo, For, Show } from 'solid-js';
import { useI18n } from '@/contexts';
import { cursor } from '@/directives';
import { paths } from '@/router';
import { formatPostDate, getPosts } from '@/services';

export default function BlogIndex() {
  const i18n = useI18n();
  const posts = createMemo(() => getPosts(i18n.locale));

  return (
    <main class="mx-auto max-w-3xl p-8">
      <Title>{i18n.t('blog.title')}</Title>
      <a
        href={paths()}
        ref={cursor({ behavior: 'underline' })}
        class="text-sm text-muted"
      >
        {i18n.t('blog.home')}
      </a>
      <h1 class="mt-8 mb-8 text-3xl font-bold">{i18n.t('blog.title')}</h1>
      <Show
        when={posts().length > 0}
        fallback={<p class="text-muted">{i18n.t('blog.empty')}</p>}
      >
        <ul class="flex flex-col gap-6">
          <For each={posts()}>
            {(post) => (
              <li>
                <a
                  href={paths.blog(post.slug)}
                  ref={cursor({ behavior: 'frame' })}
                  class="block rounded p-2"
                >
                  <h2 class="text-xl font-semibold">{post.title}</h2>
                  <time class="text-sm text-muted" datetime={post.date}>
                    {formatPostDate(post.date, i18n.locale)}
                  </time>
                  <p class="mt-1">{post.description}</p>
                </a>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </main>
  );
}
