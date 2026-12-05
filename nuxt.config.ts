// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/content', '@nuxt/image', '@nuxt/ui', 'nuxt-studio', 'motion-v/nuxt'],
  css: ['@/assets/css/main.css'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  fonts: {
    families: [
      {
        name: 'Allo',
        provider: 'npm',
        weights: ['100 900'],
        styles: ['normal', 'italic'],
        providerOptions: { npm: { package: 'allo-font', file: 'allo.css' } }
      }
    ]
  },
  content: {
    experimental: { sqliteConnector: 'bun' }
  }
})
