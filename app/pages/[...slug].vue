<script setup lang="ts">
const route = useRoute()
const { data: page } = await useAsyncData(() => {
  return queryCollection('content').path(route.path).first()
})
</script>

<template>
  <div v-if="page" class="w-full max-w-(--ui-container) mx-auto px-4 py-20 sm:px-6 lg:px-8">
    <ContentRenderer :value="page" class="space-y-10" />
  </div>
</template>
