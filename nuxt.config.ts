// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/content', '@nuxt/image', '@nuxt/ui', 'nuxt-studio', 'motion-v/nuxt'],
  css: ['@/assets/css/main.css'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  nitro: {
    preset: 'bun'
  },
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
