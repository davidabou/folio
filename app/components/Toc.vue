<script setup lang="ts">
import type { ContentCollectionItem } from '@nuxt/content'

const { page } = defineProps<{
  page: ContentCollectionItem
}>()

const items = computed(() => {
  let section = 0
  return (page.body?.toc?.links ?? []).flatMap(link => [
    {
      id: link.id,
      text: link.text,
      number: rowNumber(section++),
      level: 2
    },
    ...(link.children ?? []).map(child => ({
      id: child.id,
      text: child.text,
      number: '',
      level: 3
    }))
  ])
})

// The sections in view, as many as the window shows. A section runs from its heading to the
// next one at its level or above, so a section stays lit while its subsections are read;
// the last one runs to the end of the text.
const visible = ref<string[]>([])
let frame = 0
function update() {
  frame = 0
  const headings = items.value.map(({ id }) => document.getElementById(id))
  const end = headings.at(-1)?.parentElement?.getBoundingClientRect().bottom ?? 0
  visible.value = items.value.filter((item, index) => {
    const top = headings[index]?.getBoundingClientRect().top
    if (top === undefined) return false
    const next = items.value.findIndex((other, i) => i > index && other.level <= item.level)
    const bottom = headings[next]?.getBoundingClientRect().top ?? end
    return top < innerHeight && bottom > 0
  }).map(({ id }) => id)
}
function onScroll() {
  frame ||= requestAnimationFrame(update)
}

onMounted(() => {
  update()
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', onScroll, { passive: true })
})
onBeforeUnmount(() => {
  removeEventListener('scroll', onScroll)
  removeEventListener('resize', onScroll)
  cancelAnimationFrame(frame)
})

// The hash is swapped in place, keeping the router's history state, so the router doesn't jump there itself
function go(id: string) {
  document.getElementById(id)!.scrollIntoView({
    behavior: prefersReducedMotion()
      ? 'auto'
      : 'smooth'
  })
  history.replaceState(history.state, '', `#${id}`)
}
</script>

<template>
  <nav
    v-if="items.length > 1"
    class="rule-b grid grid-cols-[3.5rem_minmax(0,1fr)] xl:hidden"
    aria-label="Contents"
  >
    <ListHead :columns="['No.', 'Contents']" />

    <a
      v-for="item in items"
      :key="item.id"
      :href="`#${item.id}`"
      class="group col-span-full grid grid-cols-subgrid border-b border-rule last:border-b-0"
      @click.prevent="go(item.id)"
    >
      <span class="mono border-r border-rule py-2.5 pl-5 leading-5 text-mute group-hover:text-acc">
        {{ item.number }}
      </span>
      <span
        class="flex items-center justify-between gap-3 py-2.5 pr-5 text-sm leading-5"
        :class="item.number ? 'pl-5' : 'pl-9'"
      >
        {{ item.text }}
        <span
          class="glyph text-mute opacity-0 transition-opacity group-hover:text-acc group-hover:opacity-100"
          aria-hidden="true"
        >&darr;</span>
      </span>
    </a>
  </nav>

  <aside
    v-if="items.length > 1"
    class="absolute top-0 right-full bottom-0 hidden w-52 pr-8 xl:block"
  >
    <nav
      class="toc-rail sticky top-14 border border-frame"
      aria-label="Contents"
    >
      <FrameCorners />

      <div class="mono grid grid-cols-[2.25rem_minmax(0,1fr)] border-b border-frame text-[10px] text-mute">
        <span class="border-r border-rule py-2 pl-3">No.</span>
        <span class="px-3 py-2">Contents</span>
      </div>

      <ol class="grid grid-cols-[2.25rem_minmax(0,1fr)]">
        <li
          v-for="item in items"
          :key="item.id"
          class="group/row col-span-full grid grid-cols-subgrid border-b border-rule last:border-b-0"
        >
          <a
            :href="`#${item.id}`"
            class="group relative col-span-full grid grid-cols-subgrid"
            :aria-current="visible.includes(item.id) || undefined"
            @click.prevent="go(item.id)"
          >
            <!-- The sections in view are marked on the frame's edge. The mark runs over the row's
                 divider, so marks of sections next to each other join into one line -->
            <span
              class="absolute top-0 -bottom-px -left-px w-px bg-acc transition-opacity group-last/row:bottom-0"
              :class="visible.includes(item.id) ? 'opacity-100' : 'opacity-0'"
              aria-hidden="true"
            />
            <span
              class="mono border-r border-rule py-2 pl-3 text-[10px] leading-4 transition-colors group-hover:text-acc"
              :class="visible.includes(item.id) ? 'text-acc' : 'text-mute'"
            >
              {{ item.number }}
            </span>
            <span
              class="py-2 pr-3 text-xs leading-4 transition-colors group-hover:text-acc"
              :class="[item.number ? 'pl-3' : 'pl-6', visible.includes(item.id) ? 'text-ink' : 'text-mute']"
            >
              {{ item.text }}
            </span>
          </a>
        </li>
      </ol>
    </nav>
  </aside>
</template>
