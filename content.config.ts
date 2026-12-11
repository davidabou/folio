import { defineCollection, defineContentConfig, z } from '@nuxt/content'
import { defineSitemapSchema } from '@nuxtjs/seo/content'

export default defineContentConfig({
  collections: {
    content: defineCollection({
      type: 'page',
      source: '**/*.md',
      schema: z.object({
        title: z.string().optional(),
        description: z.string().optional(),
        date: z.string().optional(),
        tags: z.array(z.string()).optional(),
        sitemap: defineSitemapSchema()
      })
    }),
    projects: defineCollection({
      type: 'data',
      source: '1.projects/*.json',
      schema: z.object({
        name: z.string(),
        description: z.string(),
        date: z.string(),
        url: z.string().optional(),
        github: z.string().optional(),
        screenshotUrl: z.string().optional(),
        tags: z.array(z.string()).optional(),
        featured: z.boolean().optional()
      })
    }),
    writings: defineCollection({
      type: 'page',
      source: '2.writings/*.md',
      schema: z.object({
        title: z.string(),
        description: z.string(),
        date: z.string(),
        tags: z.array(z.string()).optional(),
        featured: z.boolean().optional()
      })
    })
  }
})
