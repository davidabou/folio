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
      <UIcon name="i-lucide-search" class="size-3.5 shrink-0 text-mute" />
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
    <span class="mono flex items-center px-4 text-mute tabular-nums" aria-live="polite">
      {{ shown === total ? total : `${shown} / ${total}` }}
    </span>
    <button
      v-if="filtering"
      type="button"
      class="mono flex items-center gap-1.5 px-4 py-3 text-mute hover:text-ink"
      @click="clear"
    >
      <UIcon name="i-lucide-x" class="size-3" />
      Clear
    </button>
    <button
      v-for="option in sorts"
      :key="option.key"
      type="button"
      class="mono border-l border-rule px-4 py-3"
      :class="sort === option.key ? 'bg-acc/8 text-acc' : 'text-mute hover:text-ink'"
      :aria-pressed="sort === option.key"
      @click="sort = option.key"
    >
      {{ option.label }}
    </button>
  </div>

  <div v-if="tags.length" class="mono col-span-full flex flex-wrap gap-x-4 gap-y-1 border-b border-rule px-5 py-3 tracking-[.02em] normal-case">
    <button
      v-for="tag in tags"
      :key="tag"
      type="button"
      class="-mx-1.5 px-1.5"
      :class="selected.includes(tag) ? 'bg-acc/8 text-acc' : 'text-mute hover:text-ink'"
      :aria-pressed="selected.includes(tag)"
      @click="toggle(tag)"
    >
      #{{ tag }}
    </button>
  </div>
</template>
