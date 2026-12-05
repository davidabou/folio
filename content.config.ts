import { defineContentConfig, defineCollection, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    content: defineCollection({
      type: 'page',
      source: '**/*.md',
      schema: z.object({
        title: z.string().optional(),
        description: z.string().optional()
      })
    }),
    projects: defineCollection({
      type: 'data',
      source: '1.projects/*.json',
      schema: z.object({
        name: z.string(),
        description: z.string(),
        category: z.string(),
        release: z.string().optional(),
        date: z.string(),
        url: z.string(),
        github: z.string().optional(),
        screenshotUrl: z.string().optional(),
        tags: z.array(z.string()).optional()
      })
    })
  }
})
