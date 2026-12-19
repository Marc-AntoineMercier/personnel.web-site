import { Title } from '@solidjs/meta';
import { createMemo, For, Show } from 'solid-js';
import { Container } from '@/components';
import { useI18n } from '@/contexts';
import { cursor } from '@/directives';
import { paths } from '@/router';
import { formatPostDate, getPosts } from '@/services';

export default function BlogIndex() {
  const i18n = useI18n();
  const posts = createMemo(() => getPosts(i18n.locale));

  return (
    <Container class="py-16">
      <Title>{i18n.t('blog.title')}</Title>
      <div class="max-w-3xl">
        <h1 class="font-heading text-title">{i18n.t('blog.title')}</h1>
        <Show
          when={posts().length > 0}
          fallback={<p class="mt-8 text-muted">{i18n.t('blog.empty')}</p>}
        >
          <ul class="mt-10 flex flex-col divide-y divide-border border-y border-border">
            <For each={posts()}>
              {(post) => (
                <li>
                  <a
                    href={paths.blog(post.slug)}
                    ref={cursor({ behavior: 'frame' })}
                    class="block rounded-sm py-6"
                  >
                    <h2 class="font-heading text-subheading">{post.title}</h2>
                    <time class="text-small text-muted" datetime={post.date}>
                      {formatPostDate(post.date, i18n.locale)}
                    </time>
                    <p class="mt-2 text-muted">{post.description}</p>
                  </a>
                </li>
              )}
            </For>
          </ul>
        </Show>
      </div>
    </Container>
  );
}
