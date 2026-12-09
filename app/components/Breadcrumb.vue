<script setup lang="ts">
const route = useRoute()

// /writings/foo → ['/writings', '/writings/foo']
const paths = computed(() => {
  const segments = route.path.split('/').filter(Boolean)
  return segments.map((_, i) => `/${segments.slice(0, i + 1).join('/')}`)
})

const { data: titles } = await useAsyncData(
  () => `crumbs:${route.path}`,
  async () => {
    const pages = await queryCollection('content')
      .where('path', 'IN', paths.value)
      .select('path', 'title')
      .all()
    return Object.fromEntries(pages.map(page => [page.path, page.title]))
  }
)

const crumbs = computed(() => paths.value.map(path => ({
  path,
  label: titles.value?.[path] || path.split('/').pop()!.replace(/-/g, ' ')
})))
</script>

<template>
  <nav
    aria-label="Breadcrumb"
    class="min-w-0"
  >
    <ol class="mono flex min-w-0 items-center text-mute">
      <li class="shrink-0">
        <NuxtLink
          to="/"
          class="block py-3.5 hover:text-acc"
        >David Abou</NuxtLink>
      </li>
      <li
        v-for="(crumb, i) in crumbs"
        :key="crumb.path"
        class="flex min-w-0 items-center"
        :class="{ 'shrink-0': i < crumbs.length - 1 }"
      >
        <span
          class="px-2 text-frame"
          aria-hidden="true"
        >/</span>
        <NuxtLink
          v-if="i < crumbs.length - 1"
          :to="crumb.path"
          class="block py-3.5 hover:text-acc"
        >
          {{ crumb.label }}
        </NuxtLink>
        <span
          v-else
          aria-current="page"
          class="truncate py-3.5 text-ink"
        >{{ crumb.label }}</span>
      </li>
    </ol>
  </nav>
</template>
