import { SKILL_CATEGORIES } from '@/content/categories';
import { defineSkill, identifySkills } from '@/services/skills/skill.define';

import airflow from './logos/airflow.svg';
import angular from './logos/angular.svg';
import aws from './logos/aws.svg';
import bootstrap from './logos/bootstrap.svg';
import capacitor from './logos/capacitor.svg';
import csharp from './logos/csharp.svg';
import css from './logos/css.svg';
import cypress from './logos/cypress.svg';
import docker from './logos/docker.svg';
import docusaurus from './logos/docusaurus.svg';
import dotnet from './logos/dotnet.svg';
import express from './logos/express.svg';
import git from './logos/git.svg';
import githubActions from './logos/github-actions.svg';
import godot from './logos/godot.svg';
import golang from './logos/golang.svg';
import graphql from './logos/graphql.svg';
import html from './logos/html.svg';
import ionic from './logos/ionic.svg';
import java from './logos/java.svg';
import javascript from './logos/javascript.svg';
import jenkins from './logos/jenkins.svg';
import jest from './logos/jest.svg';
import jwt from './logos/jwt.svg';
import latex from './logos/latex.svg';
import mariadb from './logos/mariadb.svg';
import mkdocs from './logos/mkdocs.svg';
import mongodb from './logos/mongodb.svg';
import mui from './logos/mui.svg';
import mysql from './logos/mysql.svg';
import nestjs from './logos/nestjs.svg';
import nuxt from './logos/nuxt.svg';
import postgresql from './logos/postgresql.svg';
import postman from './logos/postman.svg';
import python from './logos/python.svg';
import raspberryPi from './logos/raspberry-pi.svg';
import reactNative from './logos/react-native.svg';
import react from './logos/react.svg';
import redis from './logos/redis.svg';
import rust from './logos/rust.svg';
import solid from './logos/solid.svg';
import springBoot from './logos/spring-boot.svg';
import sql from './logos/sql.svg';
import swagger from './logos/swagger.svg';
import tailwindcss from './logos/tailwindcss.svg';
import terraform from './logos/terraform.svg';
import typescript from './logos/typescript.svg';
import vite from './logos/vite.svg';
import vitest from './logos/vitest.svg';
import vue from './logos/vue.svg';

const { backend, databases, devops, frontend, games, hardware, languages, mobile, testing, tools } = SKILL_CATEGORIES;

const DEFINITIONS = {
  typescript: defineSkill({
    name: 'TypeScript',
    category: languages,
    level: 'core',
    icon: typescript,
  }),
  solid: defineSkill({
    name: 'Solid',
    category: frontend,
    level: 'core',
    icon: solid,
  }),
  angular: defineSkill({
    name: 'Angular',
    category: frontend,
    level: 'core',
    icon: angular,
  }),
  tailwind: defineSkill({
    name: 'Tailwind CSS',
    category: frontend,
    level: 'practiced',
    icon: tailwindcss,
  }),
  vite: defineSkill({
    name: 'Vite',
    category: tools,
    level: 'practiced',
    icon: vite,
  }),
  vitest: defineSkill({
    name: 'Vitest',
    category: testing,
    level: 'core',
    icon: vitest,
  }),
  'github-actions': defineSkill({
    name: 'GitHub Actions',
    category: devops,
    level: 'practiced',
    icon: githubActions,
  }),
  csharp: defineSkill({
    name: 'C#',
    category: languages,
    level: 'practiced',
    icon: csharp,
  }),
  java: defineSkill({
    name: 'Java',
    category: languages,
    level: 'core',
    icon: java,
  }),
  rust: defineSkill({
    name: 'Rust',
    category: languages,
    level: 'practiced',
    icon: rust,
  }),
  golang: defineSkill({
    name: 'Go',
    category: languages,
    level: 'practiced',
    icon: golang,
  }),
  vue: defineSkill({
    name: 'Vue',
    category: frontend,
    level: 'practiced',
    icon: vue,
  }),
  nuxt: defineSkill({
    name: 'Nuxt',
    category: frontend,
    level: 'practiced',
    icon: nuxt,
  }),
  dotnet: defineSkill({
    name: '.NET',
    category: backend,
    level: 'practiced',
    icon: dotnet,
  }),
  'spring-boot': defineSkill({
    name: 'Spring Boot',
    category: backend,
    level: 'core',
    icon: springBoot,
  }),
  postgresql: defineSkill({
    name: 'PostgreSQL',
    category: databases,
    level: 'core',
    icon: postgresql,
  }),
  mysql: defineSkill({
    name: 'MySQL',
    category: databases,
    level: 'practiced',
    icon: mysql,
  }),
  mariadb: defineSkill({
    name: 'MariaDB',
    category: databases,
    level: 'practiced',
    icon: mariadb,
  }),
  docker: defineSkill({
    name: 'Docker',
    category: devops,
    level: 'core',
    icon: docker,
  }),
  terraform: defineSkill({
    name: 'Terraform',
    category: devops,
    level: 'practiced',
    icon: terraform,
  }),
  aws: defineSkill({
    name: 'AWS',
    category: devops,
    level: 'practiced',
    icon: aws,
  }),
  godot: defineSkill({
    name: 'Godot',
    category: games,
    level: 'practiced',
    icon: godot,
  }),
  javascript: defineSkill({
    name: 'JavaScript',
    category: languages,
    level: 'practiced',
    icon: javascript,
  }),
  python: defineSkill({
    name: 'Python',
    category: languages,
    level: 'practiced',
    icon: python,
  }),
  html: defineSkill({
    name: 'HTML',
    category: frontend,
    level: 'practiced',
    icon: html,
  }),
  css: defineSkill({
    name: 'CSS',
    category: frontend,
    level: 'practiced',
    icon: css,
  }),
  sql: defineSkill({
    name: 'SQL',
    category: databases,
    level: 'practiced',
    icon: sql,
  }),
  react: defineSkill({
    name: 'React',
    category: frontend,
    level: 'core',
    icon: react,
  }),
  'react-native': defineSkill({
    name: 'React Native',
    category: mobile,
    level: 'practiced',
    icon: reactNative,
  }),
  bootstrap: defineSkill({
    name: 'Bootstrap',
    category: frontend,
    level: 'practiced',
    icon: bootstrap,
  }),
  mui: defineSkill({
    name: 'Material UI',
    category: frontend,
    level: 'practiced',
    icon: mui,
  }),
  ionic: defineSkill({
    name: 'Ionic',
    category: mobile,
    level: 'practiced',
    icon: ionic,
  }),
  capacitor: defineSkill({
    name: 'Capacitor',
    category: mobile,
    level: 'practiced',
    icon: capacitor,
  }),
  nestjs: defineSkill({
    name: 'NestJS',
    category: backend,
    level: 'practiced',
    icon: nestjs,
  }),
  express: defineSkill({
    name: 'Express',
    category: backend,
    level: 'practiced',
    icon: express,
  }),
  graphql: defineSkill({
    name: 'GraphQL',
    category: backend,
    level: 'practiced',
    icon: graphql,
  }),
  jwt: defineSkill({
    name: 'JWT',
    category: backend,
    level: 'practiced',
    icon: jwt,
  }),
  swagger: defineSkill({
    name: 'Swagger',
    category: testing,
    level: 'core',
    icon: swagger,
  }),
  mongodb: defineSkill({
    name: 'MongoDB',
    category: databases,
    level: 'practiced',
    icon: mongodb,
  }),
  redis: defineSkill({
    name: 'Redis',
    category: databases,
    level: 'practiced',
    icon: redis,
  }),
  airflow: defineSkill({
    name: 'Apache Airflow',
    category: backend,
    level: 'practiced',
    icon: airflow,
  }),
  jenkins: defineSkill({
    name: 'Jenkins',
    category: devops,
    level: 'practiced',
    icon: jenkins,
  }),
  git: defineSkill({
    name: 'Git',
    category: tools,
    level: 'core',
    icon: git,
  }),
  jest: defineSkill({
    name: 'Jest',
    category: testing,
    level: 'core',
    icon: jest,
  }),
  cypress: defineSkill({
    name: 'Cypress',
    category: testing,
    level: 'practiced',
    icon: cypress,
  }),
  postman: defineSkill({
    name: 'Postman',
    category: testing,
    level: 'practiced',
    icon: postman,
  }),
  docusaurus: defineSkill({
    name: 'Docusaurus',
    category: testing,
    level: 'practiced',
    icon: docusaurus,
  }),
  mkdocs: defineSkill({
    name: 'MkDocs',
    category: testing,
    level: 'practiced',
    icon: mkdocs,
  }),
  latex: defineSkill({
    name: 'LaTeX',
    category: tools,
    level: 'practiced',
    icon: latex,
  }),
  'raspberry-pi': defineSkill({
    name: 'Raspberry Pi',
    category: hardware,
    level: 'practiced',
    icon: raspberryPi,
  }),
} as const;

export const SKILLS = identifySkills(DEFINITIONS);
