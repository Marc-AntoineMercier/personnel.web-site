import { Title } from '@solidjs/meta';
import { useParams } from '@solidjs/router';
import { dynamic } from '@solidjs/web';
import { createMemo, Errored, For, Show } from 'solid-js';
import { Container, mdxComponents } from '@/components';
import { useI18n } from '@/contexts';
import { cursor } from '@/directives';
import { paths } from '@/router';
import { formatPostDate, getPost } from '@/services';

export default function BlogPost() {
  const i18n = useI18n();
  const params = useParams();
  const post = createMemo(() => getPost(params.slug ?? '', i18n.locale));
  const Content = dynamic(() => post()?.load());

  return (
    <Container class="py-16">
      <a
        href={paths.blog}
        ref={cursor({ behavior: 'underline' })}
        class="text-small text-muted hover:text-foreground"
      >
        {i18n.t('blog.back')}
      </a>
      <Show
        when={post()}
        fallback={
          <>
            <Title>{i18n.t('blog.notFound')}</Title>
            <h1 class="mt-8 font-heading text-title">
              {i18n.t('blog.notFound')}
            </h1>
          </>
        }
      >
        {(current) => (
          <article class="mt-10 max-w-3xl">
            <Title>{current().title}</Title>
            <time class="text-small text-muted" datetime={current().date}>
              {formatPostDate(current().date, i18n.locale)}
            </time>
            <Show when={!current().translated}>
              <p class="mt-2 text-small text-muted">
                {i18n.t('blog.untranslated')}
              </p>
            </Show>
            <Show when={current().tags.length > 0}>
              <ul class="mt-2 flex flex-wrap gap-2 text-small text-accent">
                <For each={current().tags}>{(tag) => <li>#{tag}</li>}</For>
              </ul>
            </Show>
            <div class="prose mt-6 max-w-none prose-code:before:content-none prose-code:after:content-none">
              <Errored
                fallback={<p class="text-muted">{i18n.t('blog.error')}</p>}
              >
                <Content components={mdxComponents} />
              </Errored>
            </div>
          </article>
        )}
      </Show>
    </Container>
  );
}
