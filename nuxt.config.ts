export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxt/image',
    '@nuxt/ui',
    'nuxt-studio',
    'motion-v/nuxt',
    '@nuxtjs/seo',
    '@vercel/analytics'
  ],
  devtools: { enabled: true },
  app: {
    head: {
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }
      ]
    }
  },
  css: ['@/assets/css/main.css'],
  site: {
    url: 'https://folio.abou.dev',
    name: 'David Abou',
    description: 'Software engineer, stargazer on the side.',
    defaultLocale: 'en'
  },
  content: {
    experimental: { sqliteConnector: 'bun' }
  },
  compatibilityDate: '2025-07-15',
  eslint: {
    config: {
      stylistic: { commaDangle: 'never', braceStyle: '1tbs' }
    }
  },
  fonts: {
    families: [
      {
        name: 'Allo',
        provider: 'npm',
        providerOptions: {
          npm: { package: 'allo-font', file: 'allo.css' }
        }
      }
    ]
  },
  ogImage: {
    // Otherwise the renderer fetches fonts over HTTP, which Vercel's deployment protection blocks on previews
    bundleFonts: true
  },
  schemaOrg: {
    identity: {
      type: 'Person',
      name: 'David Abou',
      jobTitle: 'Software Engineer',
      url: 'https://folio.abou.dev',
      sameAs: [
        'https://github.com/davidabou',
        'https://linkedin.com/in/david-abou24'
      ]
    }
  },
  skewProtection: false
})
