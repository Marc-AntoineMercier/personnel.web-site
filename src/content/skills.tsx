import { defineSkill } from '@/services/skills/skill.define';

import csharp from './logos/csharp.svg';
import docker from './logos/docker.svg';
import dotnet from './logos/dotnet.svg';
import githubActions from './logos/github-actions.svg';
import godot from './logos/godot.svg';
import java from './logos/java.svg';
import nuxt from './logos/nuxt.svg';
import postgresql from './logos/postgresql.svg';
import solid from './logos/solid.svg';
import springBoot from './logos/spring-boot.svg';
import tailwindcss from './logos/tailwindcss.svg';
import terraform from './logos/terraform.svg';
import typescript from './logos/typescript.svg';
import vite from './logos/vite.svg';
import vitest from './logos/vitest.svg';
import vue from './logos/vue.svg';

export const SKILLS = {
  typescript: defineSkill({
    name: 'TypeScript',
    category: 'languages',
    level: 'core',
    icon: typescript,
  }),
  solid: defineSkill({
    name: 'Solid',
    category: 'frontend',
    level: 'core',
    icon: solid,
  }),
  tailwind: defineSkill({
    name: 'Tailwind CSS',
    category: 'frontend',
    level: 'practiced',
    icon: tailwindcss,
  }),
  vite: defineSkill({
    name: 'Vite',
    category: 'tools',
    level: 'practiced',
    icon: vite,
  }),
  vitest: defineSkill({
    name: 'Vitest',
    category: 'testing',
    level: 'practiced',
    icon: vitest,
  }),
  'github-actions': defineSkill({
    name: 'GitHub Actions',
    category: 'devops',
    level: 'practiced',
    icon: githubActions,
  }),
  csharp: defineSkill({
    name: 'C#',
    category: 'languages',
    level: 'practiced',
    icon: csharp,
  }),
  java: defineSkill({
    name: 'Java',
    category: 'languages',
    level: 'practiced',
    icon: java,
  }),
  vue: defineSkill({
    name: 'Vue',
    category: 'frontend',
    level: 'practiced',
    icon: vue,
  }),
  nuxt: defineSkill({
    name: 'Nuxt',
    category: 'frontend',
    level: 'practiced',
    icon: nuxt,
  }),
  dotnet: defineSkill({
    name: '.NET',
    category: 'backend',
    level: 'practiced',
    icon: dotnet,
  }),
  'spring-boot': defineSkill({
    name: 'Spring Boot',
    category: 'backend',
    level: 'practiced',
    icon: springBoot,
  }),
  postgresql: defineSkill({
    name: 'PostgreSQL',
    category: 'databases',
    level: 'practiced',
    icon: postgresql,
  }),
  docker: defineSkill({
    name: 'Docker',
    category: 'devops',
    level: 'practiced',
    icon: docker,
  }),
  terraform: defineSkill({
    name: 'Terraform',
    category: 'devops',
    level: 'practiced',
    icon: terraform,
  }),
  aws: defineSkill({
    name: 'AWS',
    category: 'devops',
    level: 'practiced',
  }),
  godot: defineSkill({
    name: 'Godot',
    category: 'games',
    level: 'practiced',
    icon: godot,
  }),
} as const;
