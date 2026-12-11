<script setup lang="ts">
const route = useRoute()
const { data: page } = await useAsyncData(
  () => `page:${route.path}`,
  () => queryCollection('content').path(route.path).first()
)

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const isWriting = computed(() => route.path.startsWith('/writings/'))
const hasBody = computed(() => !!page.value?.body?.value?.length)

// The home page's title is already the site name
useHead({ titleTemplate: route.path === '/' ? '%s' : undefined })

useSeoMeta({
  title: () => page.value?.title,
  description: () => page.value?.description,
  ogType: () => isWriting.value ? 'article' : 'website',
  articlePublishedTime: () => isWriting.value ? page.value?.date : undefined
})

defineOgImage('Page', {
  title: page.value.title,
  description: page.value.description,
  kicker: isWriting.value
    ? `Writing · ${new Date(page.value.date!).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}`
    : undefined
})

if (isWriting.value) {
  useSchemaOrg([
    defineArticle({
      '@type': 'BlogPosting',
      'headline': page.value.title,
      'description': page.value.description,
      'datePublished': page.value.date
    })
  ])
}
</script>

<template>
  <article
    v-if="page && isWriting"
    class="intro-body relative"
  >
    <WritingHeader :page="page" />
    <Toc :page="page" />
    <ContentRenderer
      v-if="hasBody"
      :value="page"
      class="rule-b px-5 py-4"
    />
  </article>

  <ContentRenderer
    v-else-if="page"
    :value="page"
    class="intro-body"
  />
</template>
