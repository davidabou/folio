<script setup lang="ts">
interface Photo { src: string, alt: string, caption: string }

const { items, start = 1 } = defineProps<{
  items: Photo[]
  // Figure numbers carry on across the article's plates
  start?: number
}>()

const dialog = ref<HTMLDialogElement>()
const opened = ref<number>()
const current = computed(() => opened.value === undefined ? undefined : items[opened.value])

// Rendered before opening, so the dialog can focus its close button
async function show(index: number) {
  opened.value = index
  await nextTick()
  dialog.value!.showModal()
}
</script>

<template>
  <div class="-mx-5 my-8 grid grid-cols-2 border-y border-rule">
    <!-- A subgrid, so the captions line up even though the border makes the first image a pixel narrower, so shorter -->
    <figure
      v-for="(item, i) in items"
      :key="item.src"
      class="m-0 row-span-2 grid grid-rows-subgrid border-r border-rule last:border-r-0"
    >
      <button
        type="button"
        class="block cursor-zoom-in p-5"
        :aria-label="`Enlarge: ${item.alt}`"
        @click="show(i)"
      >
        <NuxtImg
          :src="item.src"
          :alt="item.alt"
          width="640"
          class="aspect-square w-full border border-rule object-cover"
        />
      </button>
      <figcaption class="mono grid grid-cols-[3.5rem_minmax(0,1fr)] border-t border-rule">
        <span class="border-r border-rule py-3 pl-5 text-mute">{{ rowNumber(start - 1 + i) }}</span>
        <span class="px-5 py-3">{{ item.caption }}</span>
      </figcaption>
    </figure>
  </div>

  <dialog
    ref="dialog"
    class="lightbox m-auto max-h-none max-w-none overflow-visible border-0 bg-transparent p-0 text-ink backdrop:bg-paper/90"
    @click="dialog?.close()"
    @close="opened = undefined"
  >
    <figure
      v-if="current && opened !== undefined"
      class="relative m-0 border border-frame bg-paper"
    >
      <FrameCorners />
      <NuxtImg
        :src="current.src"
        :alt="current.alt"
        width="1080"
        densities="x1"
        class="block h-auto max-h-[80vh] w-auto max-w-[90vw]"
      />
      <figcaption class="mono grid grid-cols-[3.5rem_minmax(0,1fr)_auto] border-t border-frame">
        <span class="border-r border-rule py-3 pl-5 text-mute">{{ rowNumber(start - 1 + opened) }}</span>
        <span class="truncate px-5 py-3">{{ current.caption }}</span>
        <UButton
          autofocus
          class="border-l border-rule"
        >
          <span
            class="glyph"
            aria-hidden="true"
          >
            &cross;
          </span>

          Close
        </UButton>
      </figcaption>
    </figure>
  </dialog>
</template>
