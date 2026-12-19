import { Title } from '@solidjs/meta';
import { createMemo } from 'solid-js';
import {
  About,
  Contact,
  FeaturedProjects,
  Hero,
  SkillsOverview,
} from '@/components';
import { useI18n } from '@/contexts';
import { getProfile } from '@/services/profile/profile';

export default function Home() {
  const i18n = useI18n();
  const profile = createMemo(() => getProfile(i18n.locale));

  return (
    <>
      <Title>{profile().name}</Title>
      <Hero />
      <FeaturedProjects />
      <SkillsOverview />
      <About />
      <Contact />
    </>
  );
}
