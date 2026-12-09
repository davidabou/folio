<script setup lang="ts">
import type { ContentCollectionItem } from '@nuxt/content'

const { page } = defineProps<{
  page: ContentCollectionItem
}>()

const minutes = computed(() => readingMinutes(page.body?.value ?? []))
</script>

<template>
  <header class="rule-b flex flex-col gap-3.5 px-5 pt-10 pb-9">
    <h1 class="page-title text-balance">
      {{ page.title }}
    </h1>
    <p
      v-if="page.description"
      class="text-sm text-mute"
    >
      {{ page.description }}
    </p>
  </header>

  <dl class="rule-b mono grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))]">
    <div
      v-if="page.date"
      class="flex flex-col gap-1 border-r border-rule px-5 py-3.5 last:border-r-0"
    >
      <dt class="text-mute">
        Published
      </dt>
      <dd>
        <NuxtTime
          :datetime="page.date"
          locale="en"
          month="short"
          day="numeric"
          year="numeric"
          time-zone="UTC"
        />
      </dd>
    </div>
    <div
      v-if="minutes"
      class="flex flex-col gap-1 border-r border-rule px-5 py-3.5 last:border-r-0"
    >
      <dt class="text-mute">
        Reading
      </dt>
      <dd>~{{ minutes }} min</dd>
    </div>
  </dl>
</template>
