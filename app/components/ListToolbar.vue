<script setup lang="ts">
import type { ListSort } from '~/composables/useListFilter'

const { tags, label, shown, total } = defineProps<{
  tags: string[]
  shown: number
  total: number
  // aria-label of the search field
  label: string
}>()

const search = defineModel<string>('search', { required: true })
const sort = defineModel<ListSort>('sort', { required: true })
const selected = defineModel<string[]>('selected', { required: true })

const sorts: { key: ListSort, label: string }[] = [
  { key: 'newest', label: 'Newest' },
  { key: 'a-z', label: 'A–Z' }
]

const filtering = computed(() => !!search.value.trim() || selected.value.length > 0)

function toggle(tag: string) {
  selected.value = selected.value.includes(tag)
    ? selected.value.filter(t => t !== tag)
    : [...selected.value, tag]
}

function clear() {
  search.value = ''
  selected.value = []
}
</script>

<template>
  <div class="col-span-full flex border-b border-rule">
    <label class="flex min-w-0 flex-1 items-center gap-3 pl-5">
      <UIcon
        name="i-lucide-search"
        class="size-3.5 shrink-0 text-mute"
      />
      <input
        v-model="search"
        type="text"
        placeholder="Search"
        spellcheck="false"
        autocomplete="off"
        :aria-label="label"
        class="mono min-w-0 flex-1 bg-transparent py-3 text-ink outline-none placeholder:text-mute"
      >
    </label>
    <span
      class="mono flex items-center px-4 text-mute tabular-nums"
      aria-live="polite"
    >
      {{ shown === total ? total : `${shown} / ${total}` }}
    </span>
    <UButton
      v-if="filtering"
      icon="i-lucide-x"
      label="Clear"
      @click="clear"
    />
    <UButton
      v-for="option in sorts"
      :key="option.key"
      :label="option.label"
      :active="sort === option.key"
      :aria-pressed="sort === option.key"
      class="border-l border-rule"
      @click="sort = option.key"
    />
  </div>

  <div
    v-if="tags.length"
    class="col-span-full flex flex-wrap gap-x-4 gap-y-1 border-b border-rule px-5 py-3"
  >
    <UButton
      v-for="tag in tags"
      :key="tag"
      :label="`#${tag}`"
      :active="selected.includes(tag)"
      :aria-pressed="selected.includes(tag)"
      class="-mx-1.5 px-1.5 py-0 tracking-[.02em] normal-case"
      @click="toggle(tag)"
    />
  </div>
</template>
