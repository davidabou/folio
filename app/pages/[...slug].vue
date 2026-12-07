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

useSeoMeta({
  title: () => page.value?.title,
  description: () => page.value?.description,
  ogType: () => isWriting.value ? 'article' : 'website',
  articlePublishedTime: () => isWriting.value ? page.value?.date : undefined
})
</script>

<template>
  <!-- relative: the contents hang in the left margin on wide screens -->
  <article v-if="page && isWriting" class="intro-body relative">
    <WritingHeader :page="page" />
    <Toc :page="page" />
    <ContentRenderer v-if="hasBody" :value="page" class="rule-b px-5 py-4" />
  </article>

  <ContentRenderer v-else-if="page" :value="page" class="intro-body" />
</template>
