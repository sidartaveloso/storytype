import { defineConfig } from 'vitepress';

// The component gallery (the Storybook of @storytype/components) is published
// beside this site, at /components/, by the same workflow. It is not a page of
// VitePress, so the links to it carry the whole address.
const GALLERY = 'https://sidartaveloso.github.io/storytype/components/';

export default defineConfig({
  title: 'Storytype',
  description:
    'Vue 3 components you can see before you install, the standard they follow, and a CLI that checks it',
  base: '/storytype/',

  rewrites: {
    'en/:rest*': ':rest*',
  },

  locales: {
    root: {
      label: 'English',
      lang: 'en',
      link: '/',
      themeConfig: {
        nav: [
          { text: 'Guide', link: '/guide/introduction' },
          { text: 'Packages', link: '/guide/packages' },
          { text: 'CLI', link: '/cli/' },
          { text: 'Components', link: GALLERY, target: '_self' },
        ],
        sidebar: {
          '/guide/': [
            {
              text: 'Getting Started',
              items: [
                { text: 'What is Storytype?', link: '/guide/introduction' },
                { text: 'Quick Start', link: '/guide/quick-start' },
              ],
            },
            {
              text: 'What is in the box',
              items: [
                { text: 'Components', link: '/guide/components' },
                { text: 'Packages', link: '/guide/packages' },
              ],
            },
          ],
          '/cli/': [
            {
              text: 'CLI Commands',
              items: [
                { text: 'Overview', link: '/cli/' },
                { text: 'Generate', link: '/cli/generate' },
                { text: 'Normalize', link: '/cli/normalize' },
                { text: 'Analyze', link: '/cli/analyze' },
              ],
            },
          ],
        },
      },
    },
    'pt-br': {
      label: 'Português',
      lang: 'pt-BR',
      link: '/pt-br/',
      themeConfig: {
        nav: [
          { text: 'Guia', link: '/pt-br/guide/introduction' },
          { text: 'Pacotes', link: '/pt-br/guide/packages' },
          { text: 'CLI', link: '/pt-br/cli/' },
          { text: 'Componentes', link: GALLERY, target: '_self' },
        ],
        sidebar: {
          '/pt-br/guide/': [
            {
              text: 'Começando',
              items: [
                { text: 'O que é Storytype?', link: '/pt-br/guide/introduction' },
                { text: 'Início Rápido', link: '/pt-br/guide/quick-start' },
              ],
            },
            {
              text: 'O que tem na caixa',
              items: [
                { text: 'Componentes', link: '/pt-br/guide/components' },
                { text: 'Pacotes', link: '/pt-br/guide/packages' },
              ],
            },
          ],
          '/pt-br/cli/': [
            {
              text: 'Comandos CLI',
              items: [
                { text: 'Visão Geral', link: '/pt-br/cli/' },
                { text: 'Generate', link: '/pt-br/cli/generate' },
                { text: 'Normalize', link: '/pt-br/cli/normalize' },
                { text: 'Analyze', link: '/pt-br/cli/analyze' },
              ],
            },
          ],
        },
        outline: {
          label: 'Nesta página',
        },
        docFooter: {
          prev: 'Anterior',
          next: 'Próximo',
        },
      },
    },
  },

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Storytype',

    socialLinks: [{ icon: 'github', link: 'https://github.com/sidartaveloso/storytype' }],

    search: {
      provider: 'local',
    },

    editLink: {
      pattern: 'https://github.com/sidartaveloso/storytype/edit/main/docs/:path',
    },

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026-present Sidarta Veloso',
    },
  },

  markdown: {
    lineNumbers: true,
  },

  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }]],
});
