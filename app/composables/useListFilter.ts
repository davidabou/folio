export type ListSort = 'newest' | 'a-z'

// A search, a filter by tags and a sort over a list already ordered newest first.
// `text` gives the strings the search looks in, `name` the one A–Z sorts on
export function useListFilter<T extends { tags?: string[] }>(
  items: Ref<T[] | null | undefined>,
  { text, name }: { text: (item: T) => (string | undefined)[], name: (item: T) => string }
) {
  const search = ref('')
  const sort = ref<ListSort>('newest')
  const selectedTags = ref<string[]>([])

  const allTags = computed(() =>
    [
      ...new Set(items.value?.flatMap(item => item.tags ?? []))
    ].sort()
  )

  const shown = computed(() => {
    const q = search.value.trim().toLowerCase()
    const matches = (items.value ?? []).filter(item =>
      selectedTags.value.every(t => item.tags?.includes(t))
      && (!q || [
        ...text(item),
        ...(item.tags ?? [])
      ].some(s => s?.toLowerCase().includes(q)))
    )
    return sort.value === 'a-z'
      ? [...matches].sort((a, b) => name(a).localeCompare(name(b)))
      : matches
  })

  return {
    search,
    sort,
    selectedTags,
    allTags,
    shown
  }
}
