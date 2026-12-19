import { Title } from '@solidjs/meta';
import type { RouteDefinition } from '@solidjs/router';
import { httpStatus } from '@solidjs/web';
import { For } from 'solid-js';
import {
  Button,
  Callout,
  Card,
  Chip,
  Container,
  LanguageSelect,
  SectionHeading,
  TextLink,
  ThemeSelect,
} from '@/components';
import { useToast } from '@/contexts';
import NotFound from './[...404]';

export const route = {
  preload: () => {
    if (!import.meta.env.DEV) httpStatus(404);
  },
} satisfies RouteDefinition;

const COLORS = [
  { name: 'background', swatch: 'bg-background' },
  { name: 'surface', swatch: 'bg-surface' },
  { name: 'foreground', swatch: 'bg-foreground' },
  { name: 'muted', swatch: 'bg-muted' },
  { name: 'border', swatch: 'bg-border' },
  { name: 'accent', swatch: 'bg-accent' },
  { name: 'success', swatch: 'bg-success' },
  { name: 'danger', swatch: 'bg-danger' },
] as const;

const SIZES = [
  { name: 'title', style: 'font-heading text-title', text: 'Titre de page' },
  { name: 'heading', style: 'font-heading text-heading', text: 'Titre de section' },
  { name: 'subheading', style: 'font-heading text-subheading', text: 'Sous-titre' },
  { name: 'body', style: 'text-body', text: 'Texte courant, lisible, avec un interligne généreux.' },
  { name: 'small', style: 'text-small', text: 'Petit texte et légendes.' },
  { name: 'label', style: 'text-label uppercase text-muted', text: 'Étiquette en majuscules' },
] as const;

function Guide() {
  const toast = useToast();

  return (
    <main class="py-16">
      <Title>Guide de style</Title>
      <Container class="flex flex-col gap-20">
        <header>
          <h1 class="font-heading text-title">Guide de style</h1>
          <p class="mt-4 max-w-prose text-muted">
            Cette page n'existe qu'en développement. Elle montre les briques du
            site dans le thème courant.
          </p>
          <div class="mt-6 flex gap-2">
            <ThemeSelect />
            <LanguageSelect />
          </div>
        </header>

        <section class="flex flex-col gap-8">
          <SectionHeading number="01" kicker="Couleurs" title="Les couleurs du thème" />
          <ul class="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <For each={COLORS}>
              {(color) => (
                <li>
                  <div class={['h-16 rounded-sm border border-border', color.swatch]} />
                  <p class="mt-2 text-small text-muted">{color.name}</p>
                </li>
              )}
            </For>
          </ul>
        </section>

        <section class="flex flex-col gap-8">
          <SectionHeading number="02" kicker="Typographie" title="Fraunces et Inter" />
          <p class="font-heading text-display">
            Marc-Antoine <em class="font-medium text-accent">Mercier</em>
          </p>
          <ul class="flex flex-col gap-6">
            <For each={SIZES}>
              {(size) => (
                <li>
                  <p class="text-label uppercase text-muted">{size.name}</p>
                  <p class={size.style}>{size.text}</p>
                </li>
              )}
            </For>
          </ul>
        </section>

        <section class="flex flex-col gap-8">
          <SectionHeading number="03" kicker="Boutons" title="Plein et à trait" />
          <div class="flex flex-wrap items-center gap-4">
            <Button>Bouton plein</Button>
            <Button href="/blog">Lien plein</Button>
            <Button disabled>Plein désactivé</Button>
          </div>
          <div class="flex flex-wrap items-center gap-4">
            <Button variant="outline">Bouton à trait</Button>
            <Button variant="outline" href="/blog">
              Lien à trait
            </Button>
            <Button variant="outline" disabled>
              À trait désactivé
            </Button>
          </div>
        </section>

        <section class="flex flex-col gap-8">
          <SectionHeading number="04" kicker="Liens" title="Liens de texte" />
          <p class="max-w-prose">
            Un paragraphe avec <TextLink href="/blog">un lien interne</TextLink>{' '}
            et <TextLink href="https://github.com" external>un lien externe</TextLink>
            , soulignés d'un trait de la couleur d'accent.
          </p>
        </section>

        <section class="flex flex-col gap-8">
          <SectionHeading number="05" kicker="Étiquettes" title="Niveaux de compétence" />
          <div class="flex flex-wrap items-center gap-3">
            <Chip variant="core">Maîtrisé</Chip>
            <Chip variant="practiced">Pratiqué</Chip>
            <Chip variant="learning">En apprentissage</Chip>
            <Chip>Neutre</Chip>
          </div>
        </section>

        <section class="flex flex-col gap-8">
          <SectionHeading number="06" kicker="Cartes" title="Surface et filet d'accent" />
          <div class="grid gap-4 sm:grid-cols-2">
            <Card>
              <p class="text-label uppercase text-muted">Carte simple</p>
              <h3 class="mt-2 font-heading text-subheading">Nom du projet</h3>
              <p class="mt-2 text-muted">Un texte court qui décrit le projet.</p>
            </Card>
            <Card href="/blog">
              <p class="text-label uppercase text-muted">Carte lien</p>
              <h3 class="mt-2 font-heading text-subheading">Nom du projet</h3>
              <p class="mt-2 text-muted">Toute la carte est cliquable.</p>
            </Card>
          </div>
        </section>

        <section class="flex flex-col gap-8">
          <SectionHeading number="07" kicker="Notifications" title="Information, succès, erreur" />
          <div class="flex flex-wrap items-center gap-4">
            <Button variant="outline" onClick={() => toast.info('Une information.')}>
              Notification d'information
            </Button>
            <Button variant="outline" onClick={() => toast.success('Enregistré.')}>
              Notification de succès
            </Button>
            <Button variant="outline" onClick={() => toast.error('Échec de l’envoi.')}>
              Notification d'erreur
            </Button>
          </div>
        </section>

        <section class="flex flex-col gap-8">
          <SectionHeading number="08" kicker="Encadré" title="Encadré du blog" />
          <Callout title="À savoir">
            Un encadré met en avant une remarque dans le texte d'un article.
          </Callout>
        </section>
      </Container>
    </main>
  );
}

export default import.meta.env.DEV ? Guide : NotFound;
