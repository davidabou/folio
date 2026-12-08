export default defineNuxtConfig({
  modules: ['@nuxt/content', '@nuxt/image', '@nuxt/ui', 'nuxt-studio', 'motion-v/nuxt'],
  css: ['@/assets/css/main.css'],
  app: {
    head: {
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }
      ]
    }
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  fonts: {
    families: [
      {
        name: 'Allo',
        provider: 'npm',
        providerOptions: { npm: { package: 'allo-font', file: 'allo.css' } }
      }
    ]
  },
  content: {
    experimental: { sqliteConnector: 'bun' }
  }
})
