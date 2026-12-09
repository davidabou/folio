<script setup lang="ts">
// A link that shows an image above it on hover, for writings:
// :peek[link text]{href="…" image="…" alt="…"}
defineProps<{
  href: string
  image: string
  alt: string
}>()

// A link broken over two lines has a box per line: the popover sits over the hovered line,
// not centred on the box around both. Read live, so it follows the page as it scrolls.
const link = shallowRef<HTMLElement>()
const line = ref(0)
const reference = {
  getBoundingClientRect: () => link.value?.getClientRects()[line.value] ?? new DOMRect()
}

function onEnter(e: MouseEvent) {
  const el = e.currentTarget as HTMLElement
  const index = [
    ...el.getClientRects()
  ].findIndex(r => e.clientY >= r.top && e.clientY <= r.bottom)
  link.value = el
  line.value = Math.max(index, 0)
}
</script>

<template>
  <UPopover
    mode="hover"
    :open-delay="100"
    :close-delay="100"
    :reference="link ? reference : undefined"
    :content="{ side: 'top', sideOffset: 12 }"
    :ui="{ content: 'relative rounded-none border border-frame bg-paper shadow-none ring-0' }"
  >
    <ProseA
      :href="href"
      @mouseenter="onEnter"
    >
      <slot />
    </ProseA>

    <template #content>
      <FrameCorners />
      <!-- `animated` keeps every frame of a GIF, which webp can hold in a fraction of the size -->
      <NuxtImg
        :src="image"
        :alt="alt"
        width="192"
        format="webp"
        :modifiers="{ animated: true }"
        class="block w-48"
      />
    </template>
  </UPopover>
</template>
