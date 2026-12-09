export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxt/image',
    '@nuxt/ui',
    'nuxt-studio',
    'motion-v/nuxt'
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
  }
})
