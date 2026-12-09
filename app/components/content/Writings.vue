<script setup lang="ts">
const { featured = false } = defineProps<{
  featured?: boolean
}>()

const { data: writings } = await useAsyncData(`writings:${featured ? 'featured' : 'all'}`, () => {
  const query = queryCollection('writings')
  return (featured
    ? query.where('featured', '=', true)
    : query).order('date', 'DESC').all()
})

const { search, sort, selectedTags, allTags, shown: filtered } = useListFilter(writings, {
  text: w => [w.title, w.description],
  name: w => w.title
})
const shown = computed(() => featured
  ? writings.value ?? []
  : filtered.value)
</script>

<template>
  <section class="rule-b">
    <SectionHeading
      v-if="featured"
      label="Writings"
    />

    <!-- Rows share the outer grid's tracks through subgrid, so the date column fits its widest cell -->
    <div class="grid grid-cols-[3.5rem_minmax(0,1fr)_auto]">
      <ListToolbar
        v-if="!featured"
        v-model:search="search"
        v-model:sort="sort"
        v-model:selected="selectedTags"
        :tags="allTags"
        :shown="shown.length"
        :total="writings?.length ?? 0"
        label="Search writings"
      />

      <ListHead
        v-if="!featured"
        :columns="['No.', 'Title', 'Date']"
      />

      <NuxtLink
        v-for="(writing, index) in shown"
        :key="writing.path"
        :to="writing.path"
        class="group col-span-full grid grid-cols-subgrid border-b border-rule"
        :class="{ 'last:border-b-0': !featured }"
      >
        <span class="mono border-r border-rule pt-4 pl-5 text-mute group-hover:text-acc">
          {{ rowNumber(index) }}
        </span>
        <span class="flex min-w-0 flex-col gap-1 px-5 py-3.5">
          <span class="font-medium">{{ writing.title }}</span>
          <span class="text-sm text-mute">{{ writing.description }}</span>
        </span>
        <NuxtTime
          :datetime="writing.date"
          locale="en"
          month="short"
          day="numeric"
          year="numeric"
          time-zone="UTC"
          class="mono hidden pt-4 text-nowrap text-mute group-hover:text-acc sm:block"
          :class="featured ? 'px-5' : 'border-l border-rule pr-5 pl-4'"
        />
      </NuxtLink>
    </div>

    <NuxtLink
      v-if="featured"
      to="/writings"
      class="mono block py-4 pr-5 pl-19"
    >
      All writings <span class="glyph">&rarr;</span>
    </NuxtLink>
  </section>
</template>
